import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateMessageDto, QueryMessagesDto } from './message.dto';

export const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  status: string;
  sourcePage: string;
  createdAt: string;
}

@Injectable()
export class MessagesService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Field-level validation. Returns a map of field -> message using the
   * same wording as the prototype so the form can render errors inline
   * beside the offending input.
   */
  validate(form: { name?: string; email?: string; message?: string }) {
    const errors: Record<string, string> = {};
    const name = (form.name ?? '').trim();
    const email = (form.email ?? '').trim();
    const message = (form.message ?? '').trim();

    if (!name) errors.name = 'Please tell us your name.';
    if (!email) errors.email = 'Please add an email so we can reply.';
    else if (!EMAIL_PATTERN.test(email)) errors.email = 'That email address looks incomplete.';
    if (message.length < 8) errors.message = 'A little more detail helps us reply well.';

    return errors;
  }

  create(dto: CreateMessageDto): { message: ContactMessage; success: true } {
    const errors = this.validate(dto);
    if (Object.keys(errors).length) {
      // 422 carries the per-field map the contact form binds to.
      throw new UnprocessableEntityException({
        statusCode: 422,
        message: 'Please check the highlighted fields.',
        errors,
      });
    }

    const info = this.db.run(
      `INSERT INTO contact_messages (name, email, message, source_page)
       VALUES (@name, @email, @message, @sourcePage)`,
      {
        name: dto.name.trim(),
        email: dto.email.trim().toLowerCase(),
        message: dto.message.trim(),
        sourcePage: dto.sourcePage ?? 'contact',
      },
    );

    return { success: true, message: this.findOne(Number(info.lastInsertRowid)) };
  }

  findAll(query: QueryMessagesDto = {}) {
    const rows = this.db.all(
      `SELECT * FROM contact_messages ORDER BY datetime(created_at) DESC, id DESC`,
    );
    const all = rows.map((r) => this.toDto(r));

    const status = query.status && query.status !== 'all' ? query.status : null;
    const search = (query.search || '').trim().toLowerCase();

    const items = all.filter((m) => {
      if (status && m.status !== status) return false;
      if (search && !`${m.name} ${m.email} ${m.message}`.toLowerCase().includes(search))
        return false;
      return true;
    });

    const counts = MESSAGE_STATUSES.reduce((acc, s) => {
      acc[s] = all.filter((m) => m.status === s).length;
      return acc;
    }, {} as Record<string, number>);

    return { items, count: items.length, total: all.length, counts };
  }

  findOne(id: number): ContactMessage {
    const row = this.db.one(`SELECT * FROM contact_messages WHERE id = @id`, { id });
    if (!row) throw new NotFoundException(`Message ${id} not found`);
    return this.toDto(row);
  }

  updateStatus(id: number, status: string): ContactMessage {
    this.findOne(id);
    this.db.run(
      `UPDATE contact_messages SET status = @status, updated_at = datetime('now') WHERE id = @id`,
      { id, status },
    );
    return this.findOne(id);
  }

  remove(id: number) {
    this.findOne(id);
    this.db.run(`DELETE FROM contact_messages WHERE id = @id`, { id });
    return { id, deleted: true };
  }

  private toDto(row: any): ContactMessage {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      message: row.message,
      status: row.status,
      sourcePage: row.source_page ?? '',
      createdAt: row.created_at,
    };
  }
}
