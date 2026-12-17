import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDocumentDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsOptional()
  @IsString()
  contentRaw?: string;

  @IsOptional()
  @IsString()
  @IsIn(['text', 'markdown', 'html']) //Decorador para calidar que el dato sea uno de esos tres
  contentFormat?: string;
}
