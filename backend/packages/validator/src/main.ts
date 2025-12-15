import { NestFactory, Reflector } from "@nestjs/core";
import { ClassSerializerInterceptor, ValidationPipe } from "@nestjs/common";
import { WinstonModule } from "nest-winston";
import { transports, format } from "winston";
import { AppModule } from "./app.module";
import { PrismaService } from "@modules/prisma/prisma.service";
import { setupScalar } from "./config/scalar/scalar.config";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger({
      transports: [
        new transports.Console({
          level: process.env.NODE_ENV === "production" ? "warn" : "debug",
          format: format.combine(
            format.timestamp(),
            format.colorize(),
            format.simple(),
          ),
        }),
      ],
    }),
  });

  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector), {
      excludeExtraneousValues: true,
    }),
  );

  app.enableCors({
    origin: "*",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    allowedHeaders: "Content-Type, Accept, Authorization",
  });

  setupScalar(app);

  const prismaService = app.get(PrismaService);
  await prismaService.enableShutdownHooks(app);

  const port = Number(process.env.VALIDATOR_PORT ?? 3000);
  await app.listen(port);
}

bootstrap();
