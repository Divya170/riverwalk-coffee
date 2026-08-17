import { Injectable, OnModuleDestroy, OnModuleInit, Logger } from '@nestjs/common';
import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import { seed } from './seed';

/**
 * Thin wrapper around better-sqlite3. Owns connection lifecycle,
 * schema migration and first-run seeding.
 */
@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private database: Database.Database;

  onModuleInit() {
    this.connect();
    this.migrate();
    seed(this.db);
  }

  onModuleDestroy() {
    this.database?.close();
  }

  get db(): Database.Database {
    if (!this.database) this.connect();
    return this.database;
  }

  private connect() {
    const configured = process.env.DATABASE_PATH || '../database/app.sqlite';
    const file = path.isAbsolute(configured)
      ? configured
      : path.resolve(process.cwd(), configured);

    fs.mkdirSync(path.dirname(file), { recursive: true });
    this.database = new Database(file);
    this.database.pragma('journal_mode = WAL');
    this.database.pragma('foreign_keys = ON');
    this.logger.log(`SQLite connected at ${file}`);
  }

  private migrate() {
    const candidates = [
      path.join(__dirname, 'schema.sql'),
      path.resolve(process.cwd(), 'src/database/schema.sql'),
    ];
    const schemaFile = candidates.find((c) => fs.existsSync(c));
    if (!schemaFile) throw new Error('schema.sql not found');
    this.database.exec(fs.readFileSync(schemaFile, 'utf8'));
    this.logger.log('Schema applied');
  }

  /** Rows as plain objects. */
  all<T = any>(sql: string, params: any = {}): T[] {
    return this.db.prepare(sql).all(params) as T[];
  }

  one<T = any>(sql: string, params: any = {}): T | undefined {
    return this.db.prepare(sql).get(params) as T | undefined;
  }

  run(sql: string, params: any = {}) {
    return this.db.prepare(sql).run(params);
  }
}
