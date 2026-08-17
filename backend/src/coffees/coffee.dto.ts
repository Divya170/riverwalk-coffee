import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength,
} from 'class-validator';
import { BREW_METHODS, ROAST_LEVELS } from './coffees.service';

export class CreateCoffeeDto {
  @IsString() @MinLength(2) @MaxLength(120)
  name: string;

  @IsOptional() @IsString()
  slug?: string;

  @IsOptional() @IsString()
  num?: string;

  @IsIn(ROAST_LEVELS, { message: `roastLevel must be one of: ${ROAST_LEVELS.join(', ')}` })
  roastLevel: string;

  @IsOptional() @IsArray() @IsIn(BREW_METHODS, { each: true })
  brewMethods?: string[];

  @IsOptional() @IsString() @MaxLength(400) notes?: string;
  @IsOptional() @IsString() @MaxLength(2000) blurb?: string;
  @IsOptional() @IsString() @MaxLength(2000) brewing?: string;
  @IsOptional() @IsString() @MaxLength(200) origin?: string;
  @IsOptional() @IsString() @MaxLength(200) process?: string;
  @IsOptional() @IsString() @MaxLength(200) elevation?: string;
  @IsOptional() @IsString() imageSlot?: string;
  @IsOptional() @IsString() imageAlt?: string;

  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @Type(() => Number) @IsInt() position?: number;
}

export class UpdateCoffeeDto extends PartialType(CreateCoffeeDto) {}

export class QueryCoffeeDto {
  @IsOptional() @IsString() roast?: string;
  @IsOptional() @IsString() brew?: string;
  @IsOptional() @IsString() search?: string;
}
