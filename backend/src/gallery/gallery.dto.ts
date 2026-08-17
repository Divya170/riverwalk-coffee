import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateGalleryDto {
  @IsString() @MinLength(1) @MaxLength(60) tag: string;
  @IsString() @MinLength(1) @MaxLength(200) caption: string;
  @IsOptional() @IsString() ratio?: string;
  @IsOptional() @IsBoolean() wide?: boolean;
  @IsOptional() @IsString() imageSlot?: string;
  @IsOptional() @IsString() imageAlt?: string;
  @IsOptional() @Type(() => Number) @IsInt() position?: number;
}

export class UpdateGalleryDto extends PartialType(CreateGalleryDto) {}

export class QueryGalleryDto {
  @IsOptional() @IsString() tag?: string;
  @IsOptional() @IsString() search?: string;
}
