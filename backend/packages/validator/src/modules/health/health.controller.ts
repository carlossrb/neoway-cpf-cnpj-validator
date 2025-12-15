import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { ApiTagWithDescription } from "@neoway/shared";
import { HealthService } from "./health.service";

@ApiTagWithDescription(
  "Health",
  "Server health check and status information including uptime and query count",
)
@Controller("status")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: "Get server status",
    description:
      "Returns server uptime in seconds and the total number of queries performed since server start.",
  })
  @ApiResponse({
    status: 200,
    description: "Server status retrieved successfully",
    schema: {
      type: "object",
      properties: {
        status: { type: "string", example: "ok" },
        timestamp: {
          type: "string",
          format: "date-time",
          example: "2024-01-01T00:00:00.000Z",
        },
        uptime: {
          type: "number",
          example: 3600,
          description: "Uptime in seconds",
        },
        queryCount: {
          type: "number",
          example: 150,
          description: "Total queries count",
        },
      },
    },
  })
  async check() {
    return this.healthService.check();
  }
}
