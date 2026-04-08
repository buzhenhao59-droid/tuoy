import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class TagCreateRequestDto {
  @IsString()
  @IsNotEmpty()
  tag_key!: string;

  @IsString()
  @IsNotEmpty()
  display_name!: string;

  @IsOptional()
  @IsString()
  language_code?: string | null;
}

export class TagUpdateRequestDto {
  @IsOptional()
  @IsString()
  tag_key?: string;

  @IsOptional()
  @IsString()
  display_name?: string;

  @IsOptional()
  @IsString()
  language_code?: string | null;
}
