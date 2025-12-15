import { INestApplication } from "@nestjs/common";
import { setupScalar as setupSharedScalar, ScalarConfig } from "@neoway/shared";
import { setupDocs } from "..";

/**
 * Configures the Scalar UI within the Validator service using the shared helpers.
 */
export function setupScalar(app: INestApplication): void {
  const config: ScalarConfig = {
    setupDocs,
    theme: "elysiajs",
  };

  setupSharedScalar(app, config);
}
