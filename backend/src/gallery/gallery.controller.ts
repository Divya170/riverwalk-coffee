import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { GalleryService } from './gallery.service';
import { CreateGalleryDto, QueryGalleryDto, UpdateGalleryDto } from './gallery.dto';

@Controller('gallery')
export class GalleryController {
  constructor(private readonly gallery: GalleryService) {}

  @Get()
  findAll(@Query() query: QueryGalleryDto) {
    return this.gallery.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.gallery.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateGalleryDto) {
    return this.gallery.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateGalleryDto) {
    return this.gallery.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.gallery.remove(id);
  }
}
