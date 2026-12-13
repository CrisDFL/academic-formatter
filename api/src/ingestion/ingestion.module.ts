import { Module } from '@nestjs/common';
import { IngestionController } from './ingestion.controller';
import { IngestionService } from './ingestion.service';
import { AuthGuard } from 'src/auth/auth.guard';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  controllers: [IngestionController],
  providers: [IngestionService, AuthGuard],
  imports: [DatabaseModule],
})
export class IngestionModule {}
