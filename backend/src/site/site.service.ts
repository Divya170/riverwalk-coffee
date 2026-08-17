import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CoffeesService } from '../coffees/coffees.service';
import { MenuService } from '../menu/menu.service';
import { GalleryService } from '../gallery/gallery.service';
import { ContentService } from '../content/content.service';

/**
 * Navigation is defined server-side so page order, labels and the numbering
 * used by the mobile menu stay in one place.
 */
const NAV = [
  { key: 'coffee', label: 'Coffee', href: '/coffee', primary: true },
  { key: 'menu', label: 'Menu', href: '/menu', primary: true },
  { key: 'about', label: 'Our Story', href: '/about', primary: true },
  { key: 'gallery', label: 'Gallery', href: '/gallery', primary: true },
  { key: 'visit', label: 'Visit', href: '/visit', primary: true },
  { key: 'contact', label: 'Contact', href: '/contact', primary: false },
];

@Injectable()
export class SiteService {
  constructor(
    private readonly db: DatabaseService,
    private readonly coffees: CoffeesService,
    private readonly menu: MenuService,
    private readonly gallery: GalleryService,
    private readonly content: ContentService,
  ) {}

  getSettings(): Record<string, string> {
    const rows = this.db.all(`SELECT key, value FROM site_settings`);
    return rows.reduce((acc, r) => {
      acc[r.key] = r.value;
      return acc;
    }, {} as Record<string, string>);
  }

  updateSettings(patch: Record<string, any>) {
    const stmt = this.db.db.prepare(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES (@key, @value, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = @value, updated_at = datetime('now')`,
    );
    const tx = this.db.db.transaction((entries: [string, any][]) => {
      entries.forEach(([key, value]) => stmt.run({ key, value: String(value) }));
    });
    tx(Object.entries(patch));
    return this.getSettings();
  }

  getNavigation() {
    return {
      primary: NAV.filter((n) => n.primary),
      all: NAV.map((n, i) => ({ ...n, num: String(i + 1).padStart(2, '0') })),
    };
  }

  /** Everything the shell (header, footer, mobile menu, sticky CTA) needs. */
  getLayout() {
    const settings = this.getSettings();
    return {
      settings,
      navigation: this.getNavigation(),
      year: new Date().getFullYear(),
      showPlaceholders: settings.show_placeholders !== 'false',
    };
  }

  getHomePage() {
    const featured = this.coffees.findFeatured();
    return {
      settings: this.getSettings(),
      heroSlides: this.content.findAll('hero-slides').items,
      featuredCoffee: featured,
      highlightCoffees: this.coffees.findHomeHighlights(),
      menu: this.menu.findAll().categories,
      products: this.content.findAll('products').items,
      atmosphere: this.content.findAll('atmosphere').items,
      hours: this.content.findAll('hours').items,
    };
  }

  getCoffeePage(query: { roast?: string; brew?: string; search?: string } = {}) {
    return {
      settings: this.getSettings(),
      ...this.coffees.findAll(query),
      brewGuides: this.content.findAll('brew-guides').items,
    };
  }

  getMenuPage(query: { category?: string; search?: string } = {}) {
    return {
      settings: this.getSettings(),
      ...this.menu.findAll(query),
    };
  }

  getAboutPage() {
    return {
      settings: this.getSettings(),
      philosophy: this.content.findAll('philosophy').items,
      team: this.content.findAll('team').items,
    };
  }

  getGalleryPage(query: { tag?: string; search?: string } = {}) {
    return {
      settings: this.getSettings(),
      ...this.gallery.findAll(query),
    };
  }

  getVisitPage() {
    return {
      settings: this.getSettings(),
      hours: this.content.findAll('hours').items,
    };
  }
}
