import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { CoffeesService } from './coffees.service';
import { CreateCoffeeDto, QueryCoffeeDto, UpdateCoffeeDto } from './coffee.dto';

@Controller('coffees')
export class CoffeesController {
  constructor(private readonly coffees: CoffeesService) {}

  @Get()
  findAll(@Query() query: QueryCoffeeDto) {
    return this.coffees.findAll(query);
  }

  @Get('featured')
  featured() {
    return {
      featured: this.coffees.findFeatured(),
      highlights: this.coffees.findHomeHighlights(),
    };
  }

  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.coffees.findOne(idOrSlug);
  }

  @Post()
  create(@Body() dto: CreateCoffeeDto) {
    return this.coffees.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCoffeeDto) {
    return this.coffees.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.coffees.remove(id);
  }
}
