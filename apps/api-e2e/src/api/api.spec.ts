import { randomUUID } from 'node:crypto';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { PrismaService } from '@cifraup/infrastructure';

import { AppModule } from '../../../api/src/app/app.module';

type SongReferenceRecord = {
  id: string;
  sourceUrl: string;
  createdAt: Date;
  updatedAt: Date;
};

type GenerationJobRecord = {
  id: string;
  songReferenceId: string;
  status: string;
  failureReason: string | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type GenerationResultRecord = {
  id: string;
  generationJobId: string;
  content: string;
  title: string | null;
  artist: string | null;
  key: string | null;
  capo: number | null;
  createdAt: Date;
  updatedAt: Date;
};

type InMemoryPrismaHarness = {
  prisma: PrismaService;
  reset(): void;
  getStatusHistory(jobId: string): string[];
};

function createInMemoryPrismaHarness(): InMemoryPrismaHarness {
  const songReferencesById = new Map<string, SongReferenceRecord>();
  const songReferencesByUrl = new Map<string, SongReferenceRecord>();
  const generationJobsById = new Map<string, GenerationJobRecord>();
  const generationResultsByJobId = new Map<string, GenerationResultRecord>();
  const statusHistoryByJobId = new Map<string, string[]>();

  const reset = () => {
    songReferencesById.clear();
    songReferencesByUrl.clear();
    generationJobsById.clear();
    generationResultsByJobId.clear();
    statusHistoryByJobId.clear();
  };

  const recordStatus = (jobId: string, status: string) => {
    const history = statusHistoryByJobId.get(jobId) ?? [];
    history.push(status);
    statusHistoryByJobId.set(jobId, history);
  };

  const prisma = {
    onModuleInit: async () => undefined,
    onModuleDestroy: async () => undefined,
    songReference: {
      async create({ data }: { data: { sourceUrl: string } }) {
        if (songReferencesByUrl.has(data.sourceUrl)) {
          throw new Error('Unique constraint failed on sourceUrl');
        }

        const now = new Date();
        const record: SongReferenceRecord = {
          id: randomUUID(),
          sourceUrl: data.sourceUrl,
          createdAt: now,
          updatedAt: now,
        };

        songReferencesById.set(record.id, record);
        songReferencesByUrl.set(record.sourceUrl, record);

        return record;
      },
      async findUnique({
        where,
      }: {
        where: { id?: string; sourceUrl?: string };
      }) {
        if (where.id) {
          return songReferencesById.get(where.id) ?? null;
        }

        if (where.sourceUrl) {
          return songReferencesByUrl.get(where.sourceUrl) ?? null;
        }

        return null;
      },
    },
    generationJob: {
      async create({
        data,
      }: {
        data: {
          songReferenceId: string;
          status: string;
          failureReason?: string | null;
          completedAt?: Date | null;
        };
      }) {
        if (!songReferencesById.has(data.songReferenceId)) {
          throw new Error('Foreign key constraint failed on songReferenceId');
        }

        const now = new Date();
        const record: GenerationJobRecord = {
          id: randomUUID(),
          songReferenceId: data.songReferenceId,
          status: data.status,
          failureReason: data.failureReason ?? null,
          completedAt: data.completedAt ?? null,
          createdAt: now,
          updatedAt: now,
        };

        generationJobsById.set(record.id, record);
        recordStatus(record.id, record.status);
        return record;
      },
      async findUnique({
        where,
      }: {
        where: { id: string };
      }) {
        return generationJobsById.get(where.id) ?? null;
      },
      async update({
        where,
        data,
      }: {
        where: { id: string };
        data: {
          status?: string;
          failureReason?: string | null;
          completedAt?: Date | null;
        };
      }) {
        const existing = generationJobsById.get(where.id);

        if (!existing) {
          throw new Error('Generation job not found');
        }

        const updated: GenerationJobRecord = {
          ...existing,
          status: data.status ?? existing.status,
          failureReason:
            'failureReason' in data ? data.failureReason ?? null : existing.failureReason,
          completedAt:
            'completedAt' in data ? data.completedAt ?? null : existing.completedAt,
          updatedAt: new Date(),
        };

        generationJobsById.set(updated.id, updated);
        if (data.status) {
          recordStatus(updated.id, updated.status);
        }
        return updated;
      },
    },
    generationResult: {
      async findUnique({
        where,
      }: {
        where: { generationJobId: string };
      }) {
        return generationResultsByJobId.get(where.generationJobId) ?? null;
      },
      async upsert({
        where,
        create,
        update,
      }: {
        where: { generationJobId: string };
        create: {
          generationJobId: string;
          content: string;
          title: string | null;
          artist: string | null;
          key: string | null;
          capo: number | null;
        };
        update: {
          content: string;
          title: string | null;
          artist: string | null;
          key: string | null;
          capo: number | null;
        };
      }) {
        if (!generationJobsById.has(where.generationJobId)) {
          throw new Error('Foreign key constraint failed on generationJobId');
        }

        const existing = generationResultsByJobId.get(where.generationJobId);

        if (existing) {
          const updated: GenerationResultRecord = {
            ...existing,
            content: update.content,
            title: update.title,
            artist: update.artist,
            key: update.key,
            capo: update.capo,
            updatedAt: new Date(),
          };

          generationResultsByJobId.set(updated.generationJobId, updated);
          return updated;
        }

        const now = new Date();
        const created: GenerationResultRecord = {
          id: randomUUID(),
          generationJobId: create.generationJobId,
          content: create.content,
          title: create.title,
          artist: create.artist,
          key: create.key,
          capo: create.capo,
          createdAt: now,
          updatedAt: now,
        };

        generationResultsByJobId.set(created.generationJobId, created);
        return created;
      },
    },
  } as unknown as PrismaService;

  return {
    prisma,
    reset,
    getStatusHistory(jobId: string) {
      return [...(statusHistoryByJobId.get(jobId) ?? [])];
    },
  };
}

describe('API e2e', () => {
  let app: NestFastifyApplication;
  let prisma: PrismaService;
  let prismaHarness: InMemoryPrismaHarness;
  let consoleLogSpy: jest.SpyInstance;

  beforeAll(async () => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    prismaHarness = createInMemoryPrismaHarness();
    prisma = prismaHarness.prisma;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter()
    );
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  beforeEach(() => {
    prismaHarness.reset();
  });

  afterAll(async () => {
    await app.close();
    consoleLogSpy.mockRestore();
  });

  function createSourceUrl(
    suffix: string = randomUUID(),
    params: Record<string, string> = {}
  ): string {
    const searchParams = new URLSearchParams({
      suite: 'api-e2e',
      case: suffix,
      ...params,
    });

    return `https://www.youtube.com/watch?v=dQw4w9WgXcQ&${searchParams.toString()}`;
  }

  async function waitForTerminalStatus(jobId: string) {
    const observedStatuses: string[] = [];
    const deadline = Date.now() + 5000;
    let lastHttpStatus: number | null = null;

    while (Date.now() < deadline) {
      const response = await app.inject({
        method: 'GET',
        url: `/generation-jobs/${jobId}`,
      });

      if (response.statusCode !== 200) {
        lastHttpStatus = response.statusCode;
        await new Promise((resolve) => setTimeout(resolve, 25));
        continue;
      }

      const payload = response.json() as {
        data: {
          status: string;
          confidenceState: string | null;
          result: {
            content: string;
            metadata: {
              title: string | null;
              artist: string | null;
              key: string | null;
              capo: number | null;
            };
          } | null;
          failureReason: string | null;
          completedAt: string | null;
        };
      };

      observedStatuses.push(payload.data.status);

      if (
        payload.data.status === 'completed' ||
        payload.data.status === 'completed_with_review' ||
        payload.data.status === 'failed'
      ) {
        return {
          response,
          payload,
          observedStatuses,
        };
      }

      await new Promise((resolve) => setTimeout(resolve, 25));
    }

    throw new Error(
      `Generation job ${jobId} did not reach a terminal state. Last HTTP status: ${
        lastHttpStatus ?? 200
      }. Observed states: ${observedStatuses.join(', ')}`
    );
  }

  it('should return the standardized health payload', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: {
        status: 'ok',
      },
    });
  });

  it('should create a generation job and eventually expose a completed result', async () => {
    const sourceUrl = createSourceUrl(randomUUID(), {
      title: 'Wonderwall',
      artist: 'Oasis',
      key: 'G',
      capo: '2',
      delayMs: '75',
    });

    const createResponse = await app.inject({
      method: 'POST',
      url: '/generation-jobs',
      payload: {
        sourceUrl,
      },
    });

    expect(createResponse.statusCode).toBe(201);

    const createPayload = createResponse.json() as {
      data: { jobId: string; status: string };
    };
    expect(createPayload).toMatchObject({
      data: {
        status: 'pending',
      },
    });

    const { response, payload, observedStatuses } = await waitForTerminalStatus(
      createPayload.data.jobId
    );

    expect(response.statusCode).toBe(200);
    expect(observedStatuses).toContain('processing');
    expect(prismaHarness.getStatusHistory(createPayload.data.jobId)).toEqual([
      'PENDING',
      'PROCESSING',
      'COMPLETED',
    ]);
    expect(payload).toMatchObject({
      data: {
        jobId: createPayload.data.jobId,
        status: 'completed',
        sourceUrl,
        confidenceState: 'chordReady',
        failureReason: null,
        result: {
          content: expect.stringContaining('Wonderwall'),
          metadata: {
            title: 'Wonderwall',
            artist: 'Oasis',
            key: 'G',
            capo: 2,
          },
        },
        completedAt: expect.any(String),
      },
    });
  });

  it('should expose completed_with_review when minimal metadata stays ambiguous', async () => {
    const sourceUrl = createSourceUrl(randomUUID(), {
      capo: '0',
      delayMs: '75',
    });

    const createResponse = await app.inject({
      method: 'POST',
      url: '/generation-jobs',
      payload: {
        sourceUrl,
      },
    });
    const createPayload = createResponse.json() as {
      data: { jobId: string };
    };

    const { response, payload, observedStatuses } = await waitForTerminalStatus(
      createPayload.data.jobId
    );

    expect(response.statusCode).toBe(200);
    expect(observedStatuses).toContain('processing');
    expect(prismaHarness.getStatusHistory(createPayload.data.jobId)).toEqual([
      'PENDING',
      'PROCESSING',
      'COMPLETED_WITH_REVIEW',
    ]);
    expect(payload).toEqual({
      data: {
        jobId: createPayload.data.jobId,
        status: 'completed_with_review',
        confidenceState: 'chordReadyWithReview',
        sourceUrl,
        failureReason: null,
        result: {
          content: expect.any(String),
          metadata: {
            title: 'Titulo a confirmar',
            artist: null,
            key: expect.any(String),
            capo: 0,
          },
        },
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
        completedAt: expect.any(String),
      },
    });
  });

  it('should expose failed when the generation pipeline errors', async () => {
    const sourceUrl = createSourceUrl(randomUUID(), {
      mode: 'fail',
    });

    const createResponse = await app.inject({
      method: 'POST',
      url: '/generation-jobs',
      payload: {
        sourceUrl,
      },
    });
    const createPayload = createResponse.json() as {
      data: { jobId: string };
    };

    const { response, payload } = await waitForTerminalStatus(
      createPayload.data.jobId
    );

    expect(response.statusCode).toBe(200);
    expect(payload).toEqual({
      data: {
        jobId: createPayload.data.jobId,
        status: 'failed',
        confidenceState: null,
        sourceUrl,
        failureReason: 'pipeline unavailable',
        result: null,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
        completedAt: null,
      },
    });
  });
});
