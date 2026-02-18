import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProfilesModule } from './profiles/profiles.module';
import { ProjectsModule } from './projects/projects.module';
import { HealthController } from './health.controller';

const useDatabase = process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== '';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ...(useDatabase
      ? [
          TypeOrmModule.forRoot({
            type: 'postgres',
            url: process.env.DATABASE_URL,
            autoLoadEntities: true,
            synchronize: process.env.NODE_ENV === 'development',
            logging: process.env.NODE_ENV === 'development',
          }),
          AuthModule,
          UsersModule,
          ProfilesModule,
          ProjectsModule,
        ]
      : []),
  ],
  controllers: [HealthController],
})
export class AppModule {}
