import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './health/health.module';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import { AuthController } from './auth/auth.controller';
import { AuthModule } from './auth/auth.module';
import { DocumentsModule } from './documents/documents.module';
import { IngestionModule } from './ingestion/ingestion.module';

@Module({
  imports: [
    HealthModule,
    DatabaseModule,
    // No se necesita importar ConfigModule en cada módulo, ya que se ha configurado como global en app.module.ts
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    DocumentsModule,
    IngestionModule,
  ],
  controllers: [AppController, AuthController],
  providers: [AppService],
})
export class AppModule {}
