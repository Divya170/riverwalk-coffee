import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsBoolean, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength,
} from 'class-validator';

export class CreateCategoryDto {
  @IsString() @MinLength(2) @MaxLength(80) name: string;
  @IsOptional() @IsString() slug?: string;
  @IsOptional() @IsString() @MaxLength(160) note?: string;
  @IsOptional() @Type(() => Number) @IsInt() position?: number;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

export class CreateItemDto {
  @Type(() => Number) @IsInt() categoryId: number;
  @IsString() @MinLength(1) @MaxLength(120) name: string;
  @IsOptional() @IsString() @MaxLength(400) description?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) price?: number | null;
  @IsOptional() @IsBoolean() seasonal?: boolean;
  @IsOptional() @Type(() => Number) @IsInt() position?: number;
}

export class UpdateItemDto extends PartialType(CreateItemDto) {}

export class QueryMenuDto {
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() search?: string;
  @IsOptional() seasonal?: string | boolean;
}
