import { Module } from '@nestjs/common';
import { SiteController } from './site.controller';
import { SiteService } from './site.service';
import { CoffeesModule } from '../coffees/coffees.module';
import { MenuModule } from '../menu/menu.module';
import { GalleryModule } from '../gallery/gallery.module';
import { ContentModule } from '../content/content.module';

@Module({
  imports: [CoffeesModule, MenuModule, GalleryModule, ContentModule],
  controllers: [SiteController],
  providers: [SiteService],
})
export class SiteModule {}
