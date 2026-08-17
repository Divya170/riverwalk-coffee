import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import {
  CreateCategoryDto, CreateItemDto, QueryMenuDto, UpdateCategoryDto, UpdateItemDto,
} from './menu.dto';

@Controller('menu')
export class MenuController {
  constructor(private readonly menu: MenuService) {}

  @Get()
  findAll(@Query() query: QueryMenuDto) {
    return this.menu.findAll(query);
  }

  @Get('categories/:idOrSlug')
  findCategory(@Param('idOrSlug') idOrSlug: string) {
    return this.menu.findCategory(idOrSlug);
  }

  @Post('categories')
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.menu.createCategory(dto);
  }

  @Patch('categories/:id')
  updateCategory(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto) {
    return this.menu.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  removeCategory(@Param('id', ParseIntPipe) id: number) {
    return this.menu.removeCategory(id);
  }

  @Get('items/:id')
  findItem(@Param('id', ParseIntPipe) id: number) {
    return this.menu.findItem(id);
  }

  @Post('items')
  createItem(@Body() dto: CreateItemDto) {
    return this.menu.createItem(dto);
  }

  @Patch('items/:id')
  updateItem(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateItemDto) {
    return this.menu.updateItem(id, dto);
  }

  @Delete('items/:id')
  removeItem(@Param('id', ParseIntPipe) id: number) {
    return this.menu.removeItem(id);
  }
}
