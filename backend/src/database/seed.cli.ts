import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import { seed } from './seed';

const file = path.resolve(
  process.cwd(),
  process.env.DATABASE_PATH || '../database/app.sqlite',
);
fs.mkdirSync(path.dirname(file), { recursive: true });

const db = new Database(file);
db.exec(fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf8'));
seed(db);
db.close();

console.log(`Seeded ${file}`);
