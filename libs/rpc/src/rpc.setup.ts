import { INestMicroservice, ValidationPipe } from '@nestjs/common';
import { RpcAllExceptionFilters } from './rpc.exception.filter';

export function applyToMicroservicesLayer(app: INestMicroservice) {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new RpcAllExceptionFilters())
}
