import { Module } from "@nestjs/common";
import { QueryCounterService } from "./query-counter.service";

@Module({
  providers: [QueryCounterService],
  exports: [QueryCounterService],
})
export class QueryCounterModule {}
