import { Injectable, Inject, OnModuleInit } from '@nestjs/common'
import { CACHE_MANAGER } from '@nestjs/cache-manager'
import { Cache } from 'cache-manager'

@Injectable()
export class QueryCounterService implements OnModuleInit {
  private readonly COUNT_KEY = 'query_counter:count'
  private readonly START_TIME_KEY = 'query_counter:start_time'

  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async onModuleInit(): Promise<void> {
    const now = Date.now()
    await this.cacheManager.set(this.START_TIME_KEY, now, 0)
    await this.cacheManager.set(this.COUNT_KEY, 0, 0)
  }

  async increment(): Promise<void> {
    const currentCount =
      (await this.cacheManager.get<number>(this.COUNT_KEY)) ?? 0
    await this.cacheManager.set(this.COUNT_KEY, currentCount + 1, 0)
  }

  async getCount(): Promise<number> {
    const count = await this.cacheManager.get<number>(this.COUNT_KEY)
    return count ?? 0
  }

  async getStartTime(): Promise<number> {
    const startTime = await this.cacheManager.get<number>(this.START_TIME_KEY)
    if (!startTime) {
      const now = Date.now()
      await this.cacheManager.set(this.START_TIME_KEY, now, 0)
      return now
    }
    return startTime
  }

  async getUptime(): Promise<number> {
    const startTime = await this.getStartTime()
    return Math.floor((Date.now() - startTime) / 1000)
  }
}
