import { INestApplication } from "@nestjs/common";
import { apiReference } from "@scalar/nestjs-api-reference";

export interface OpenAPIDocument {
  openapi: string;
  info: {
    title: string;
    description: string;
    version: string;
  };
  servers?: Array<{ url: string; description: string }>;
  paths: Record<string, unknown>;
  components?: {
    schemas?: Record<string, unknown>;
  };
}

export interface ScalarConfig {
  /** Base path for the documentation endpoint */
  basePath?: string;
  /** Theme for the Scalar UI */
  theme?: string | "random";
  /** Document setup function */
  setupDocs: (app: INestApplication) => OpenAPIDocument;
}

/**
 * Configures the Scalar UI within the Nest application.
 */
export function setupScalar(app: INestApplication, config: ScalarConfig): void {
  const document = config.setupDocs(app);

  // Handle theme selection
  const getTheme = (): string => {
    const baseTheme = config.theme || "default";
    if (baseTheme === "random") {
      const themes = [
        "default",
        "alternate",
        "moon",
        "purple",
        "solarized",
        "bluePlanet",
        "saturn",
        "kepler",
        "mars",
        "deepSpace",
        "laserwave",
        "none",
        "elysiajs",
      ];
      return themes[Math.floor(Math.random() * themes.length)];
    }
    return baseTheme;
  };

  const theme = getTheme();

  app.use(
    "/docs",
    apiReference({
      content: document,
      theme,
      ...(config.basePath && { basePath: config.basePath }),
    }),
  );
}
