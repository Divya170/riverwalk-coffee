import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { bool } from '../common/mappers';
import { CreateGalleryDto, QueryGalleryDto, UpdateGalleryDto } from './gallery.dto';

export interface GalleryItem {
  id: number;
  tag: string;
  caption: string;
  ratio: string;
  wide: boolean;
  imageSlot: string;
  imageAlt: string;
  position: number;
}

@Injectable()
export class GalleryService {
  constructor(private readonly db: DatabaseService) {}

  /** Tag list is derived from stored rows so new tags appear as chips automatically. */
  findAll(query: QueryGalleryDto = {}) {
    const rows = this.db.all(
      `SELECT * FROM gallery_items WHERE is_active = 1 ORDER BY position ASC, id ASC`,
    );
    const all = rows.map((r) => this.toDto(r));

    const tag = query.tag && query.tag !== 'All' ? query.tag : null;
    const search = (query.search || '').trim().toLowerCase();

    const items = all.filter((g) => {
      if (tag && g.tag !== tag) return false;
      if (search && !`${g.caption} ${g.tag} ${g.imageAlt}`.toLowerCase().includes(search))
        return false;
      return true;
    });

    const tags = ['All', ...Array.from(new Set(all.map((g) => g.tag)))];

    return {
      items,
      total: all.length,
      count: items.length,
      tags,
      applied: { tag: query.tag || 'All', search: query.search || '' },
    };
  }

  findOne(id: number): GalleryItem {
    const row = this.db.one(`SELECT * FROM gallery_items WHERE id = @id`, { id });
    if (!row) throw new NotFoundException(`Gallery item ${id} not found`);
    return this.toDto(row);
  }

  create(dto: CreateGalleryDto): GalleryItem {
    const position =
      dto.position ??
      (this.db.one(`SELECT COALESCE(MAX(position), -1) + 1 AS next FROM gallery_items`) as any)
        .next;

    const info = this.db.run(
      `INSERT INTO gallery_items (tag, caption, ratio, wide, image_slot, image_alt, position)
       VALUES (@tag, @caption, @ratio, @wide, @imageSlot, @imageAlt, @position)`,
      {
        tag: dto.tag,
        caption: dto.caption,
        ratio: dto.ratio ?? '4/5',
        wide: dto.wide ? 1 : 0,
        imageSlot: dto.imageSlot ?? null,
        imageAlt: dto.imageAlt ?? null,
        position,
      },
    );
    return this.findOne(Number(info.lastInsertRowid));
  }

  update(id: number, dto: UpdateGalleryDto): GalleryItem {
    const existing = this.findOne(id);
    this.db.run(
      `UPDATE gallery_items SET tag = @tag, caption = @caption, ratio = @ratio, wide = @wide,
         image_slot = @imageSlot, image_alt = @imageAlt, position = @position,
         updated_at = datetime('now') WHERE id = @id`,
      {
        id,
        tag: dto.tag ?? existing.tag,
        caption: dto.caption ?? existing.caption,
        ratio: dto.ratio ?? existing.ratio,
        wide: (dto.wide ?? existing.wide) ? 1 : 0,
        imageSlot: dto.imageSlot ?? existing.imageSlot,
        imageAlt: dto.imageAlt ?? existing.imageAlt,
        position: dto.position ?? existing.position,
      },
    );
    return this.findOne(id);
  }

  remove(id: number) {
    this.findOne(id);
    this.db.run(
      `UPDATE gallery_items SET is_active = 0, updated_at = datetime('now') WHERE id = @id`,
      { id },
    );
    return { id, deleted: true };
  }

  private toDto(row: any): GalleryItem {
    return {
      id: row.id,
      tag: row.tag,
      caption: row.caption,
      ratio: row.ratio,
      wide: bool(row.wide),
      imageSlot: row.image_slot ?? '',
      imageAlt: row.image_alt ?? '',
      position: row.position,
    };
  }
}
