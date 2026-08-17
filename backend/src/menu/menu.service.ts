import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { bool, formatPrice, pad } from '../common/mappers';
import {
  CreateCategoryDto,
  CreateItemDto,
  QueryMenuDto,
  UpdateCategoryDto,
  UpdateItemDto,
} from './menu.dto';

export interface MenuItem {
  id: number;
  categoryId: number;
  n: string;
  name: string;
  description: string;
  price: number | null;
  priceLabel: string;
  seasonal: boolean;
  position: number;
}

export interface MenuCategory {
  id: number;
  slug: string;
  name: string;
  note: string;
  position: number;
  items: MenuItem[];
  itemCount: number;
}

@Injectable()
export class MenuService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Full menu tree. Supports category filtering (by slug or name) and a
   * search term that matches item names and descriptions; categories with
   * no surviving items are dropped so the UI can show an empty state.
   */
  findAll(query: QueryMenuDto = {}): { categories: MenuCategory[]; totalItems: number } {
    const categories = this.db.all(
      `SELECT * FROM menu_categories WHERE is_active = 1 ORDER BY position ASC, id ASC`,
    );
    const items = this.db.all(
      `SELECT * FROM menu_items WHERE is_active = 1 ORDER BY position ASC, id ASC`,
    );

    const search = (query.search || '').trim().toLowerCase();
    const categoryKey = query.category && query.category !== 'All' ? query.category : null;
    const seasonalOnly = query.seasonal === 'true' || query.seasonal === true;

    const tree = categories
      .filter((c) =>
        categoryKey ? c.slug === categoryKey || c.name === categoryKey : true,
      )
      .map((c) => {
        const rows = items
          .filter((i) => i.category_id === c.id)
          .filter((i) => (seasonalOnly ? bool(i.seasonal) : true))
          .filter((i) =>
            search
              ? `${i.name} ${i.description ?? ''}`.toLowerCase().includes(search)
              : true,
          );

        return this.toCategoryDto(c, rows);
      })
      .filter((c) => (search || seasonalOnly ? c.items.length > 0 : true));

    return {
      categories: tree,
      totalItems: tree.reduce((sum, c) => sum + c.items.length, 0),
    };
  }

  findCategory(idOrSlug: string | number): MenuCategory {
    const row = this.db.one(
      `SELECT * FROM menu_categories WHERE (id = @key OR slug = @keyStr) AND is_active = 1`,
      { key: Number(idOrSlug) || -1, keyStr: String(idOrSlug) },
    );
    if (!row) throw new NotFoundException(`Menu category "${idOrSlug}" not found`);

    const items = this.db.all(
      `SELECT * FROM menu_items WHERE category_id = @id AND is_active = 1 ORDER BY position ASC, id ASC`,
      { id: row.id },
    );
    return this.toCategoryDto(row, items);
  }

  createCategory(dto: CreateCategoryDto): MenuCategory {
    const slug = dto.slug || this.slugify(dto.name);
    if (this.db.one(`SELECT id FROM menu_categories WHERE slug = @slug`, { slug })) {
      throw new BadRequestException(`A category with slug "${slug}" already exists`);
    }
    const position =
      dto.position ??
      (this.db.one(`SELECT COALESCE(MAX(position), -1) + 1 AS next FROM menu_categories`) as any)
        .next;

    const info = this.db.run(
      `INSERT INTO menu_categories (slug, name, note, position) VALUES (@slug, @name, @note, @position)`,
      { slug, name: dto.name, note: dto.note ?? null, position },
    );
    return this.findCategory(Number(info.lastInsertRowid));
  }

  updateCategory(id: number, dto: UpdateCategoryDto): MenuCategory {
    const existing = this.findCategory(id);
    this.db.run(
      `UPDATE menu_categories SET name = @name, slug = @slug, note = @note,
         position = @position, updated_at = datetime('now') WHERE id = @id`,
      {
        id,
        name: dto.name ?? existing.name,
        slug: dto.slug ?? existing.slug,
        note: dto.note ?? existing.note,
        position: dto.position ?? existing.position,
      },
    );
    return this.findCategory(id);
  }

  removeCategory(id: number) {
    this.findCategory(id);
    this.db.run(
      `UPDATE menu_categories SET is_active = 0, updated_at = datetime('now') WHERE id = @id`,
      { id },
    );
    this.db.run(
      `UPDATE menu_items SET is_active = 0, updated_at = datetime('now') WHERE category_id = @id`,
      { id },
    );
    return { id, deleted: true };
  }

  createItem(dto: CreateItemDto): MenuItem {
    const category = this.findCategory(dto.categoryId);
    const position =
      dto.position ??
      (
        this.db.one(
          `SELECT COALESCE(MAX(position), -1) + 1 AS next FROM menu_items WHERE category_id = @id`,
          { id: category.id },
        ) as any
      ).next;

    const info = this.db.run(
      `INSERT INTO menu_items (category_id, name, description, price, seasonal, position)
       VALUES (@categoryId, @name, @description, @price, @seasonal, @position)`,
      {
        categoryId: category.id,
        name: dto.name,
        description: dto.description ?? null,
        price: dto.price ?? null,
        seasonal: dto.seasonal ? 1 : 0,
        position,
      },
    );
    return this.findItem(Number(info.lastInsertRowid));
  }

  findItem(id: number): MenuItem {
    const row = this.db.one(`SELECT * FROM menu_items WHERE id = @id`, { id });
    if (!row) throw new NotFoundException(`Menu item ${id} not found`);
    return this.toItemDto(row, row.position);
  }

  updateItem(id: number, dto: UpdateItemDto): MenuItem {
    const existing = this.findItem(id);
    this.db.run(
      `UPDATE menu_items SET name = @name, description = @description, price = @price,
         seasonal = @seasonal, position = @position, category_id = @categoryId,
         updated_at = datetime('now') WHERE id = @id`,
      {
        id,
        name: dto.name ?? existing.name,
        description: dto.description ?? existing.description,
        price: dto.price === undefined ? existing.price : dto.price,
        seasonal: (dto.seasonal ?? existing.seasonal) ? 1 : 0,
        position: dto.position ?? existing.position,
        categoryId: dto.categoryId ?? existing.categoryId,
      },
    );
    return this.findItem(id);
  }

  removeItem(id: number) {
    this.findItem(id);
    this.db.run(
      `UPDATE menu_items SET is_active = 0, updated_at = datetime('now') WHERE id = @id`,
      { id },
    );
    return { id, deleted: true };
  }

  private toCategoryDto(row: any, itemRows: any[]): MenuCategory {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      note: row.note ?? '',
      position: row.position,
      items: itemRows.map((i, idx) => this.toItemDto(i, idx)),
      itemCount: itemRows.length,
    };
  }

  private toItemDto(row: any, index: number): MenuItem {
    return {
      id: row.id,
      categoryId: row.category_id,
      n: pad(index + 1),
      name: row.name,
      description: row.description ?? '',
      price: row.price ?? null,
      priceLabel: formatPrice(row.price, '$'),
      seasonal: bool(row.seasonal),
      position: row.position,
    };
  }

  private slugify(name: string) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
}
