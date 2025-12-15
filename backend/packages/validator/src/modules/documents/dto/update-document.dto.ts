import { IsBoolean, IsOptional } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UpdateDocumentDto {
  @ApiProperty({
    description: "Whether the document should be in the blocklist",
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  blocklist?: boolean;
}
