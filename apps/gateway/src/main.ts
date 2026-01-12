import { NestFactory } from '@nestjs/core';
import { GatewayModule } from './gateway.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  process.title = 'gateway';

  const logger = new Logger('Gateway');
  const app = await NestFactory.create(GatewayModule);

  app.enableShutdownHooks();

  const port = Number(process.env.GATEWAY_TCP_PORT ?? 5000);
  await app.listen(port);

  logger.log(`Api Gateway running on port ${port}`);
}
bootstrap();
