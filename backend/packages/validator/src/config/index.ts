import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { OpenAPIDocument, getTagDescriptions } from "@neoway/shared";

export default () => ({
  app: {
    port: Number(process.env.VALIDATOR_PORT ?? 3000),
  },
  database: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/neoway_validator",
  },
  cache: {
    host: process.env.REDIS_HOST ?? "localhost",
    port: Number(process.env.REDIS_PORT ?? 6379),
  },
});

export const setupDocs = (app: INestApplication): OpenAPIDocument => {
  const configBuilder = new DocumentBuilder()
    .setTitle("Neoway CPF/CNPJ Validator API")
    .setDescription(
      "REST API for CPF/CNPJ validation and management with CRUD operations, filtering, sorting, and blocklist functionality.",
    )
    .setVersion("0.1.0")
    .addServer(
      `http://localhost:${process.env.VALIDATOR_PORT ?? 3000}`,
      "Local server",
    );

  const tagDescriptions = getTagDescriptions();
  tagDescriptions.forEach(({ name, description }) => {
    configBuilder.addTag(name, description);
  });

  const config = configBuilder.build();
  const document = SwaggerModule.createDocument(app, config) as OpenAPIDocument;

  return document;
};
