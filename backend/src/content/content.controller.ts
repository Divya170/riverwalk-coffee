import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post,
} from '@nestjs/common';
import { ContentService } from './content.service';

/**
 * Uniform REST surface for the simple ordered content lists:
 *   /content/products | team | philosophy | brew-guides | atmosphere | hero-slides | hours
 */
@Controller('content')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get(':collection')
  findAll(@Param('collection') collection: string) {
    return this.content.findAll(collection);
  }

  @Get(':collection/:id')
  findOne(@Param('collection') collection: string, @Param('id', ParseIntPipe) id: number) {
    return this.content.findOne(collection, id);
  }

  @Post(':collection')
  create(@Param('collection') collection: string, @Body() body: Record<string, any>) {
    return this.content.create(collection, body);
  }

  @Patch(':collection/:id')
  update(
    @Param('collection') collection: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, any>,
  ) {
    return this.content.update(collection, id, body);
  }

  @Delete(':collection/:id')
  remove(@Param('collection') collection: string, @Param('id', ParseIntPipe) id: number) {
    return this.content.remove(collection, id);
  }
}
