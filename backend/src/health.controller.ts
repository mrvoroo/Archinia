import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get()
  getInfo() {
    return {
      message: 'Architect Portfolio API',
      database: process.env.DATABASE_URL ? 'PostgreSQL (TypeORM)' : 'Not used (frontend uses Firebase)',
    };
  }
}
