import { Controller, Get } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Controller('health')
export class HealthController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  check() {
    const coffees = this.db.one(`SELECT COUNT(*) AS c FROM coffees`) as any;
    return {
      status: 'ok',
      database: 'connected',
      coffees: coffees.c,
      timestamp: new Date().toISOString(),
    };
  }
}
