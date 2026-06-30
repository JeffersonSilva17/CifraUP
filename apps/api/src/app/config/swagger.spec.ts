import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { PrismaService } from '@cifraup/infrastructure';
import { AppModule } from '../app.module';

describe('Swagger configuration', () => {
  it('should expose generation job and health paths in the OpenAPI document', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        onModuleInit: async () => undefined,
        onModuleDestroy: async () => undefined,
      })
      .compile();

    const app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter()
    );
    await app.init();

    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle('CifraUP API').setVersion('1.0').build()
    );

    expect(document.paths['/health']).toBeDefined();
    expect(document.paths['/generation-jobs']).toBeDefined();
    expect(document.paths['/generation-jobs/{jobId}']).toBeDefined();
    expect(document.paths['/generation-jobs'].post?.responses?.['201']).toBeDefined();
    expect(document.paths['/generation-jobs/{jobId}'].get?.responses?.['200']).toBeDefined();

    await app.close();
  });
});
