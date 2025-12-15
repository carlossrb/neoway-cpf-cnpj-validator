import { Injectable } from "@nestjs/common";
import { QueryCounterService } from "../query-counter/query-counter.service";

@Injectable()
export class HealthService {
  constructor(private readonly queryCounter: QueryCounterService) {}

  async check() {
    const [uptime, queries] = await Promise.all([
      this.queryCounter.getUptime(),
      this.queryCounter.getCount(),
    ]);

    return {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime,
      queryCount: queries,
    };
  }
}
