import { Body, Controller, Get, Patch, Query } from '@nestjs/common';
import { SiteService } from './site.service';

@Controller('site')
export class SiteController {
  constructor(private readonly site: SiteService) {}

  @Get('settings')
  settings() {
    return this.site.getSettings();
  }

  @Patch('settings')
  updateSettings(@Body() patch: Record<string, any>) {
    return this.site.updateSettings(patch);
  }

  @Get('navigation')
  navigation() {
    return this.site.getNavigation();
  }

  @Get('layout')
  layout() {
    return this.site.getLayout();
  }

  @Get('pages/home')
  home() {
    return this.site.getHomePage();
  }

  @Get('pages/coffee')
  coffee(@Query() query: { roast?: string; brew?: string; search?: string }) {
    return this.site.getCoffeePage(query);
  }

  @Get('pages/menu')
  menu(@Query() query: { category?: string; search?: string }) {
    return this.site.getMenuPage(query);
  }

  @Get('pages/about')
  about() {
    return this.site.getAboutPage();
  }

  @Get('pages/gallery')
  gallery(@Query() query: { tag?: string; search?: string }) {
    return this.site.getGalleryPage(query);
  }

  @Get('pages/visit')
  visit() {
    return this.site.getVisitPage();
  }
}
