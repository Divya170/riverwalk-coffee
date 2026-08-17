import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { CoffeesModule } from './coffees/coffees.module';
import { MenuModule } from './menu/menu.module';
import { GalleryModule } from './gallery/gallery.module';
import { ContentModule } from './content/content.module';
import { SiteModule } from './site/site.module';
import { MessagesModule } from './messages/messages.module';
import { HealthController } from './common/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    CoffeesModule,
    MenuModule,
    GalleryModule,
    ContentModule,
    SiteModule,
    MessagesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
