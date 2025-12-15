import { Module } from "@nestjs/common";
import { DocumentsService } from "./documents.service";
import { DocumentsController } from "./documents.controller";
import { PrismaModule } from "@modules/prisma/prisma.module";
import { QueryCounterModule } from "../query-counter/query-counter.module";

@Module({
  imports: [PrismaModule, QueryCounterModule],
  controllers: [DocumentsController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
