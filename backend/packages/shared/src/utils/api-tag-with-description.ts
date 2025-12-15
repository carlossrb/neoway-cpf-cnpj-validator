import { applyDecorators } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

/**
 * Internal store that keeps tag descriptions registered via ApiTagWithDescription.
 * We later merge these descriptions into the generated OpenAPI document.
 */
const tagDescriptionStore = new Map<string, string>();

/**
 * Returns all tag descriptions accumulated so far in a structure compatible
 * with the `tags` field of the OpenAPI document.
 */
export function getTagDescriptions(): Array<{
  name: string;
  description: string;
}> {
  return Array.from(tagDescriptionStore.entries()).map(
    ([name, description]) => ({
      name,
      description,
    }),
  );
}

/**
 * Combines `@ApiTags` with an extra description parameter. When applied to a
 * controller, it behaves exactly like `@ApiTags` but also stores the
 * description so that we can inject it later into the global OpenAPI
 * document.
 *
 * @param tag - The tag name that groups the controller operations.
 * @param description - A short description for the tag.
 */
export function ApiTagWithDescription(tag: string, description: string) {
  if (!tagDescriptionStore.has(tag)) {
    tagDescriptionStore.set(tag, description);
  }

  return applyDecorators(ApiTags(tag));
}
