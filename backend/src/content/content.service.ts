import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { formatPrice } from '../common/mappers';

/**
 * Several parts of the site are plain ordered lists that differ only in
 * their columns: retail products, team members, philosophy points, brew
 * guides, atmosphere shots, hero slides and opening hours. Rather than
 * seven near-identical modules, they share one registry-driven service.
 */
interface CollectionDef {
  table: string;
  /** DTO field -> column name. */
  fields: Record<string, string>;
  /** Fields that must be present on create. */
  required: string[];
  /** Optional post-processing applied to each mapped row. */
  decorate?: (dto: any, index: number) => any;
}

export const COLLECTIONS: Record<string, CollectionDef> = {
  products: {
    table: 'products',
    fields: {
      name: 'name',
      meta: 'meta',
      price: 'price',
      ratio: 'ratio',
      imageSlot: 'image_slot',
      imageAlt: 'image_alt',
      position: 'position',
    },
    required: ['name'],
    decorate: (dto) => ({ ...dto, priceLabel: formatPrice(dto.price, '$') }),
  },
  team: {
    table: 'team_members',
    fields: {
      name: 'name',
      role: 'role',
      imageSlot: 'image_slot',
      imageAlt: 'image_alt',
      position: 'position',
    },
    required: ['name'],
  },
  philosophy: {
    table: 'philosophy_points',
    fields: { title: 'title', body: 'body', position: 'position' },
    required: ['title'],
    decorate: (dto, i) => ({ ...dto, n: String(i + 1).padStart(2, '0') }),
  },
  'brew-guides': {
    table: 'brew_guides',
    fields: { name: 'name', body: 'body', spec: 'spec', position: 'position' },
    required: ['name'],
    decorate: (dto, i) => ({ ...dto, n: String(i + 1).padStart(2, '0') }),
  },
  atmosphere: {
    table: 'atmosphere_shots',
    fields: {
      caption: 'caption',
      imageSlot: 'image_slot',
      imageAlt: 'image_alt',
      position: 'position',
    },
    required: ['caption'],
  },
  'hero-slides': {
    table: 'hero_slides',
    fields: { imageSlot: 'image_slot', imageAlt: 'image_alt', position: 'position' },
    required: [],
  },
  hours: {
    table: 'opening_hours',
    fields: { label: 'label', timeText: 'time_text', position: 'position' },
    required: ['label'],
  },
};

@Injectable()
export class ContentService {
  constructor(private readonly db: DatabaseService) {}

  private def(collection: string): CollectionDef {
    const def = COLLECTIONS[collection];
    if (!def) {
      throw new NotFoundException(
        `Unknown collection "${collection}". Available: ${Object.keys(COLLECTIONS).join(', ')}`,
      );
    }
    return def;
  }

  findAll(collection: string) {
    const def = this.def(collection);
    const rows = this.db.all(
      `SELECT * FROM ${def.table} WHERE is_active = 1 ORDER BY position ASC, id ASC`,
    );
    const items = rows.map((r, i) => this.toDto(def, r, i));
    return { items, count: items.length };
  }

  findOne(collection: string, id: number) {
    const def = this.def(collection);
    const row = this.db.one(`SELECT * FROM ${def.table} WHERE id = @id`, { id });
    if (!row) throw new NotFoundException(`${collection} item ${id} not found`);
    return this.toDto(def, row, row.position);
  }

  create(collection: string, body: Record<string, any>) {
    const def = this.def(collection);

    const missing = def.required.filter(
      (f) => body[f] === undefined || body[f] === null || body[f] === '',
    );
    if (missing.length) {
      throw new BadRequestException(`Missing required field(s): ${missing.join(', ')}`);
    }

    const position =
      body.position ??
      (this.db.one(`SELECT COALESCE(MAX(position), -1) + 1 AS next FROM ${def.table}`) as any).next;

    const entries = Object.entries(def.fields).filter(([field]) => field !== 'position');
    const columns = [...entries.map(([, col]) => col), 'position'];
    const placeholders = [...entries.map(([field]) => `@${field}`), '@position'];

    const params: Record<string, any> = { position };
    entries.forEach(([field]) => {
      params[field] = body[field] ?? null;
    });

    const info = this.db.run(
      `INSERT INTO ${def.table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')})`,
      params,
    );
    return this.findOne(collection, Number(info.lastInsertRowid));
  }

  update(collection: string, id: number, body: Record<string, any>) {
    const def = this.def(collection);
    const existing = this.findOne(collection, id);

    const entries = Object.entries(def.fields);
    const assignments = entries.map(([field, col]) => `${col} = @${field}`);
    const params: Record<string, any> = { id };
    entries.forEach(([field]) => {
      params[field] = body[field] !== undefined ? body[field] : existing[field] ?? null;
    });

    this.db.run(
      `UPDATE ${def.table} SET ${assignments.join(', ')}, updated_at = datetime('now') WHERE id = @id`,
      params,
    );
    return this.findOne(collection, id);
  }

  remove(collection: string, id: number) {
    const def = this.def(collection);
    this.findOne(collection, id);
    this.db.run(
      `UPDATE ${def.table} SET is_active = 0, updated_at = datetime('now') WHERE id = @id`,
      { id },
    );
    return { id, deleted: true };
  }

  private toDto(def: CollectionDef, row: any, index: number) {
    const dto: Record<string, any> = { id: row.id };
    Object.entries(def.fields).forEach(([field, col]) => {
      dto[field] = row[col];
    });
    return def.decorate ? def.decorate(dto, index) : dto;
  }
}
