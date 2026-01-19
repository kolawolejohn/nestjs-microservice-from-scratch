import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class SearchQueryDto {
  @IsString()
  @IsOptional()
  q?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number;
}
