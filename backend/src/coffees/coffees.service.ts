import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { bool, formatPrice, parseJson } from '../common/mappers';
import { CreateCoffeeDto, UpdateCoffeeDto, QueryCoffeeDto } from './coffee.dto';

export const ROAST_LEVELS = ['Light', 'Medium', 'Medium-Dark', 'Dark'];
export const BREW_METHODS = ['Espresso', 'Pour Over', 'Filter', 'Cold Brew'];

export interface Coffee {
  id: number;
  slug: string;
  num: string;
  name: string;
  roastLevel: string;
  brewMethods: string[];
  notes: string;
  blurb: string;
  brewing: string;
  origin: string;
  process: string;
  elevation: string;
  imageSlot: string;
  imageAlt: string;
  featured: boolean;
  position: number;
  specs: { key: string; label: string; value: string }[];
}

@Injectable()
export class CoffeesService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Roast list with roast-level, brew-method and free-text search filters.
   * "All" (or an omitted param) means no constraint on that axis.
   */
  findAll(query: QueryCoffeeDto = {}) {
    const rows = this.db.all(
      `SELECT * FROM coffees WHERE is_active = 1 ORDER BY position ASC, id ASC`,
    );

    const all = rows.map((r) => this.toDto(r));
    const roast = query.roast && query.roast !== 'All' ? query.roast : null;
    const brew = query.brew && query.brew !== 'All' ? query.brew : null;
    const search = (query.search || '').trim().toLowerCase();

    const items = all.filter((c) => {
      if (roast && c.roastLevel !== roast) return false;
      if (brew && !c.brewMethods.includes(brew)) return false;
      if (search) {
        const haystack = [c.name, c.notes, c.origin, c.roastLevel, ...c.brewMethods]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    return {
      items,
      total: all.length,
      count: items.length,
      // Filter option lists come from the data itself, not the UI.
      filters: {
        roastLevels: ['All', ...ROAST_LEVELS],
        brewMethods: ['All', ...BREW_METHODS],
      },
      applied: { roast: query.roast || 'All', brew: query.brew || 'All', search: query.search || '' },
    };
  }

  findFeatured(): Coffee | null {
    const row =
      this.db.one(
        `SELECT * FROM coffees WHERE is_active = 1 AND featured = 1 ORDER BY position ASC LIMIT 1`,
      ) ??
      this.db.one(`SELECT * FROM coffees WHERE is_active = 1 ORDER BY position ASC LIMIT 1`);
    return row ? this.toDto(row) : null;
  }

  /** The two secondary cards shown beside the featured roast on the home page. */
  findHomeHighlights(limit = 2): Coffee[] {
    const featured = this.findFeatured();
    return this.db
      .all(
        `SELECT * FROM coffees WHERE is_active = 1 AND id != @id ORDER BY position ASC LIMIT @limit`,
        { id: featured?.id ?? -1, limit },
      )
      .map((r) => this.toDto(r));
  }

  findOne(idOrSlug: string | number): Coffee {
    const row = this.db.one(
      `SELECT * FROM coffees WHERE id = @key OR slug = @keyStr LIMIT 1`,
      { key: Number(idOrSlug) || -1, keyStr: String(idOrSlug) },
    );
    if (!row) throw new NotFoundException(`Coffee "${idOrSlug}" not found`);
    return this.toDto(row);
  }

  create(dto: CreateCoffeeDto): Coffee {
    const position =
      dto.position ??
      ((this.db.one(`SELECT COALESCE(MAX(position), -1) + 1 AS next FROM coffees`) as any)
        .next as number);

    const slug = dto.slug || this.slugify(dto.name);
    const info = this.db.run(
      `INSERT INTO coffees
         (slug, num, name, roast_level, brew_methods, notes, blurb, brewing,
          origin, process, elevation, image_slot, image_alt, featured, position)
       VALUES
         (@slug, @num, @name, @roastLevel, @brewMethods, @notes, @blurb, @brewing,
          @origin, @process, @elevation, @imageSlot, @imageAlt, @featured, @position)`,
      {
        slug,
        num: dto.num || String(position + 1).padStart(2, '0'),
        name: dto.name,
        roastLevel: dto.roastLevel,
        brewMethods: JSON.stringify(dto.brewMethods ?? []),
        notes: dto.notes ?? null,
        blurb: dto.blurb ?? null,
        brewing: dto.brewing ?? null,
        origin: dto.origin ?? null,
        process: dto.process ?? null,
        elevation: dto.elevation ?? null,
        imageSlot: dto.imageSlot ?? null,
        imageAlt: dto.imageAlt ?? null,
        featured: dto.featured ? 1 : 0,
        position,
      },
    );

    if (dto.featured) this.clearOtherFeatured(Number(info.lastInsertRowid));
    return this.findOne(Number(info.lastInsertRowid));
  }

  update(id: number, dto: UpdateCoffeeDto): Coffee {
    const existing = this.findOne(id);

    this.db.run(
      `UPDATE coffees SET
         name = @name, slug = @slug, num = @num, roast_level = @roastLevel,
         brew_methods = @brewMethods, notes = @notes, blurb = @blurb, brewing = @brewing,
         origin = @origin, process = @process, elevation = @elevation,
         image_slot = @imageSlot, image_alt = @imageAlt, featured = @featured,
         position = @position, updated_at = datetime('now')
       WHERE id = @id`,
      {
        id,
        name: dto.name ?? existing.name,
        slug: dto.slug ?? existing.slug,
        num: dto.num ?? existing.num,
        roastLevel: dto.roastLevel ?? existing.roastLevel,
        brewMethods: JSON.stringify(dto.brewMethods ?? existing.brewMethods),
        notes: dto.notes ?? existing.notes,
        blurb: dto.blurb ?? existing.blurb,
        brewing: dto.brewing ?? existing.brewing,
        origin: dto.origin ?? existing.origin,
        process: dto.process ?? existing.process,
        elevation: dto.elevation ?? existing.elevation,
        imageSlot: dto.imageSlot ?? existing.imageSlot,
        imageAlt: dto.imageAlt ?? existing.imageAlt,
        featured: (dto.featured ?? existing.featured) ? 1 : 0,
        position: dto.position ?? existing.position,
      },
    );

    if (dto.featured) this.clearOtherFeatured(id);
    return this.findOne(id);
  }

  /** Soft delete keeps roast history intact for anything referencing it. */
  remove(id: number) {
    this.findOne(id);
    this.db.run(
      `UPDATE coffees SET is_active = 0, featured = 0, updated_at = datetime('now') WHERE id = @id`,
      { id },
    );
    return { id, deleted: true };
  }

  private clearOtherFeatured(keepId: number) {
    this.db.run(`UPDATE coffees SET featured = 0 WHERE id != @id`, { id: keepId });
  }

  private slugify(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  private toDto(row: any): Coffee {
    const brewMethods = parseJson<string[]>(row.brew_methods, []);
    return {
      id: row.id,
      slug: row.slug,
      num: row.num,
      name: row.name,
      roastLevel: row.roast_level,
      brewMethods,
      notes: row.notes ?? '',
      blurb: row.blurb ?? '',
      brewing: row.brewing ?? '',
      origin: row.origin ?? '',
      process: row.process ?? '',
      elevation: row.elevation ?? '',
      imageSlot: row.image_slot ?? '',
      imageAlt: row.image_alt ?? '',
      featured: bool(row.featured),
      position: row.position,
      // The detail drawer renders this spec table verbatim.
      specs: [
        { key: 'roast', label: 'Roast level', value: row.roast_level },
        { key: 'origin', label: 'Origin', value: row.origin ?? '[ to be confirmed ]' },
        { key: 'process', label: 'Process', value: row.process ?? '[ to be confirmed ]' },
        { key: 'elevation', label: 'Elevation', value: row.elevation ?? '[ to be confirmed ]' },
        { key: 'notes', label: 'Flavour notes', value: row.notes ?? '[ to be confirmed ]' },
        { key: 'brews', label: 'Best brewed', value: brewMethods.join(' · ') || '—' },
      ],
    };
  }
}

export { formatPrice };
