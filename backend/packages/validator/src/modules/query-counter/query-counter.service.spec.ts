import { describe, it, expect, beforeEach, vi } from 'vitest'
import { Test, TestingModule } from '@nestjs/testing'
import { CACHE_MANAGER } from '@nestjs/cache-manager'
import { QueryCounterService } from './query-counter.service'

describe('QueryCounterService', () => {
  const mockCacheManager = {
    get: vi.fn(),
    set: vi.fn(),
  }

  const createTestingModule = async (): Promise<TestingModule> => {
    return Test.createTestingModule({
      providers: [
        QueryCounterService,
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
      ],
    }).compile()
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockCacheManager.get.mockResolvedValue(null)
  })

  it('should be defined', async () => {
    const module = await createTestingModule()
    const service = module.get<QueryCounterService>(QueryCounterService)
    expect(service).toBeDefined()
  })

  it('should start with counter at zero', async () => {
    const module = await createTestingModule()
    const service = module.get<QueryCounterService>(QueryCounterService)
    mockCacheManager.get.mockResolvedValue(0)
    const count = await service.getCount()
    expect(count).toBe(0)
  })

  it('should increment counter', async () => {
    const module = await createTestingModule()
    const service = module.get<QueryCounterService>(QueryCounterService)
    mockCacheManager.get.mockResolvedValue(0)
    await service.increment()
    expect(mockCacheManager.set).toHaveBeenCalledWith(
      'query_counter:count',
      1,
      0
    )
  })

  it('should return initialization time', async () => {
    const module = await createTestingModule()
    const service = module.get<QueryCounterService>(QueryCounterService)
    const mockStartTime = Date.now()
    mockCacheManager.get.mockResolvedValue(mockStartTime)
    const startTime = await service.getStartTime()
    expect(startTime).toBe(mockStartTime)
  })

  it('should calculate uptime correctly', async () => {
    const module = await createTestingModule()
    const service = module.get<QueryCounterService>(QueryCounterService)
    const mockStartTime = Date.now() - 5000
    mockCacheManager.get.mockResolvedValue(mockStartTime)
    const uptime = await service.getUptime()
    expect(uptime).toBeGreaterThanOrEqual(4)
  })

  it('should reset counter and start time on initialization', async () => {
    const module = await createTestingModule()
    const service = module.get<QueryCounterService>(QueryCounterService)
    await service.onModuleInit()
    expect(mockCacheManager.set).toHaveBeenCalledWith(
      'query_counter:start_time',
      expect.any(Number),
      0
    )
    expect(mockCacheManager.set).toHaveBeenCalledWith(
      'query_counter:count',
      0,
      0
    )
  })
})
