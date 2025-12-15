import { IsString, IsNotEmpty, Matches } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateDocumentDto {
  @ApiProperty({
    description: "CPF or CNPJ number (can include formatting characters)",
    example: "11144477735",
    pattern: "^[\\d.\\-/]+$",
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[\d.\-/]+$/, {
    message: "Document must contain only numbers, dots, dashes and slashes",
  })
  number: string;
}
