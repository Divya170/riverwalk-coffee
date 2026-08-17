import type { Database } from 'better-sqlite3';

/**
 * Seeds the database with the content structure defined in the original
 * Riverwalk prototype. Every table is only populated when empty, so the
 * seed is safe to run on every boot and never overwrites edited content.
 */
export function seed(db: Database) {
  const empty = (table: string) =>
    (db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get() as any).c === 0;

  const tx = db.transaction(() => {
    if (empty('coffees')) seedCoffees(db);
    if (empty('menu_categories')) seedMenu(db);
    if (empty('gallery_items')) seedGallery(db);
    if (empty('products')) seedProducts(db);
    if (empty('team_members')) seedTeam(db);
    if (empty('philosophy_points')) seedPhilosophy(db);
    if (empty('brew_guides')) seedBrewGuides(db);
    if (empty('atmosphere_shots')) seedAtmosphere(db);
    if (empty('hero_slides')) seedHero(db);
    if (empty('opening_hours')) seedHours(db);
    if (empty('site_settings')) seedSettings(db);
  });

  tx();
}

function seedCoffees(db: Database) {
  const roasts = ['Light', 'Light', 'Medium', 'Medium', 'Medium-Dark', 'Dark'];
  const brews = [
    ['Pour Over', 'Filter'],
    ['Filter', 'Cold Brew'],
    ['Espresso', 'Filter'],
    ['Pour Over', 'Espresso'],
    ['Espresso', 'Cold Brew'],
    ['Espresso', 'Filter'],
  ];

  const stmt = db.prepare(`
    INSERT INTO coffees
      (slug, num, name, roast_level, brew_methods, notes, blurb, brewing,
       origin, process, elevation, image_slot, image_alt, featured, position)
    VALUES
      (@slug, @num, @name, @roast_level, @brew_methods, @notes, @blurb, @brewing,
       @origin, @process, @elevation, @image_slot, @image_alt, @featured, @position)
  `);

  roasts.forEach((roast, i) => {
    const num = String(i + 1).padStart(2, '0');
    stmt.run({
      slug: `roast-no-${num}`,
      num,
      name: `Roast No. ${num}`,
      roast_level: roast,
      brew_methods: JSON.stringify(brews[i]),
      notes: 'Flavour notes to be confirmed',
      blurb:
        'Roast description placeholder — Riverwalk\u2019s own words about this coffee go here.',
      brewing:
        'Brewing guidance placeholder — recommended methods, ratio and grind to be supplied with the roast sheet.',
      origin: '[ origin ]',
      process: '[ process ]',
      elevation: '[ elevation ]',
      image_slot: `rw-coffee-${i + 1}`,
      image_alt: `Coffee ${num} — bag or brewed cup`,
      featured: i === 0 ? 1 : 0,
      position: i,
    });
  });
}

function seedMenu(db: Database) {
  const categories = [
    { slug: 'espresso', name: 'Espresso', note: 'Pulled to order', count: 6, seasonal: false },
    { slug: 'coffee', name: 'Coffee', note: 'Filter & pour over', count: 5, seasonal: false },
    { slug: 'cold-drinks', name: 'Cold Drinks', note: 'Iced & cold brew', count: 5, seasonal: false },
    { slug: 'tea', name: 'Tea', note: 'Loose leaf', count: 4, seasonal: false },
    { slug: 'pastries', name: 'Pastries', note: 'Baked daily', count: 5, seasonal: false },
    { slug: 'food', name: 'Food', note: 'From the kitchen', count: 4, seasonal: false },
    { slug: 'seasonal-items', name: 'Seasonal Items', note: 'Rotating', count: 4, seasonal: true },
  ];

  const catStmt = db.prepare(
    `INSERT INTO menu_categories (slug, name, note, position) VALUES (@slug, @name, @note, @position)`,
  );
  const itemStmt = db.prepare(`
    INSERT INTO menu_items (category_id, name, description, price, seasonal, position)
    VALUES (@category_id, @name, @description, @price, @seasonal, @position)
  `);

  categories.forEach((cat, ci) => {
    const info = catStmt.run({
      slug: cat.slug,
      name: cat.name,
      note: cat.note,
      position: ci,
    });
    for (let i = 0; i < cat.count; i++) {
      itemStmt.run({
        category_id: info.lastInsertRowid,
        name: 'Item name',
        description: 'Description to be confirmed',
        price: null,
        seasonal: cat.seasonal && i < 2 ? 1 : 0,
        position: i,
      });
    }
  });
}

function seedGallery(db: Database) {
  const defs: [string, string, string, boolean][] = [
    ['Coffee', 'Espresso pour, close', '16/11', true],
    ['Café', 'Room from the door', '4/5', false],
    ['Roasting', 'Drum in motion', '4/5', false],
    ['Coffee', 'Beans, macro', '1/1', false],
    ['Café', 'Counter at midday', '16/11', true],
    ['Team', 'Barista at the machine', '4/5', false],
    ['Roasting', 'Cooling tray', '1/1', false],
    ['Coffee', 'Pour over set-up', '4/5', false],
    ['Team', 'Roaster, portrait', '1/1', false],
    ['Café', 'Window seat, afternoon', '16/11', true],
  ];

  const stmt = db.prepare(`
    INSERT INTO gallery_items (tag, caption, ratio, wide, image_slot, image_alt, position)
    VALUES (@tag, @caption, @ratio, @wide, @image_slot, @image_alt, @position)
  `);

  defs.forEach(([tag, subject, ratio, wide], i) => {
    stmt.run({
      tag,
      caption: `Fig. ${String(i + 1).padStart(2, '0')} — ${subject}`,
      ratio,
      wide: wide ? 1 : 0,
      image_slot: `rw-gal-${i + 1}`,
      image_alt: subject,
      position: i,
    });
  });
}

function seedProducts(db: Database) {
  const rows = [
    { name: 'Product 01', meta: 'Whole bean — size TBC', ratio: '4/5', slot: 'rw-prod-1', alt: 'Retail bag, front' },
    { name: 'Product 02', meta: 'Whole bean — size TBC', ratio: '1/1', slot: 'rw-prod-2', alt: 'Retail bag, angled' },
    { name: 'Product 03', meta: 'Merchandise — TBC', ratio: '4/5', slot: 'rw-prod-3', alt: 'Mug or brewing gear' },
  ];
  const stmt = db.prepare(`
    INSERT INTO products (name, meta, price, ratio, image_slot, image_alt, position)
    VALUES (@name, @meta, NULL, @ratio, @slot, @alt, @position)
  `);
  rows.forEach((r, i) => stmt.run({ ...r, position: i }));
}

function seedTeam(db: Database) {
  const stmt = db.prepare(`
    INSERT INTO team_members (name, role, image_slot, image_alt, position)
    VALUES (@name, @role, @slot, @alt, @position)
  `);
  for (let i = 1; i <= 4; i++) {
    stmt.run({
      name: '[ name ]',
      role: 'Role to be confirmed',
      slot: `rw-team-${i}`,
      alt: `Team portrait ${i}`,
      position: i - 1,
    });
  }
}

function seedPhilosophy(db: Database) {
  const rows = [
    { title: 'Sourcing', body: 'Placeholder — how green coffee is selected.' },
    { title: 'Roasting', body: 'Placeholder — batch size and profile approach.' },
    { title: 'Tasting', body: 'Placeholder — cupping and quality routine.' },
  ];
  const stmt = db.prepare(
    `INSERT INTO philosophy_points (title, body, position) VALUES (@title, @body, @position)`,
  );
  rows.forEach((r, i) => stmt.run({ ...r, position: i }));
}

function seedBrewGuides(db: Database) {
  const rows = [
    { name: 'Espresso', body: 'Recipe placeholder — dose, yield and time from the bar.', spec: 'dose — · yield — · time —' },
    { name: 'Pour Over', body: 'Recipe placeholder — grind, ratio and pour schedule.', spec: 'ratio — · grind — · total —' },
    { name: 'Batch Filter', body: 'Recipe placeholder — brew ratio and hold time.', spec: 'ratio — · temp —' },
    { name: 'Cold Brew', body: 'Recipe placeholder — steep time and dilution.', spec: 'steep — · ratio —' },
  ];
  const stmt = db.prepare(
    `INSERT INTO brew_guides (name, body, spec, position) VALUES (@name, @body, @spec, @position)`,
  );
  rows.forEach((r, i) => stmt.run({ ...r, position: i }));
}

function seedAtmosphere(db: Database) {
  const rows = [
    { caption: 'Fig. 02 — the bar', slot: 'rw-atmos-1', alt: 'Bar detail' },
    { caption: 'Fig. 03 — the tables', slot: 'rw-atmos-2', alt: 'Seating, morning light' },
    { caption: 'Fig. 04 — the roaster', slot: 'rw-atmos-3', alt: 'Roaster in the back room' },
  ];
  const stmt = db.prepare(
    `INSERT INTO atmosphere_shots (caption, image_slot, image_alt, position) VALUES (@caption, @slot, @alt, @position)`,
  );
  rows.forEach((r, i) => stmt.run({ ...r, position: i }));
}

function seedHero(db: Database) {
  const rows = [
    { slot: 'rw-hero-1', alt: 'Hero 1 — espresso being pulled' },
    { slot: 'rw-hero-2', alt: 'Hero 2 — pour over on the bar' },
    { slot: 'rw-hero-3', alt: 'Hero 3 — roasting drum / beans' },
  ];
  const stmt = db.prepare(
    `INSERT INTO hero_slides (image_slot, image_alt, position) VALUES (@slot, @alt, @position)`,
  );
  rows.forEach((r, i) => stmt.run({ ...r, position: i }));
}

function seedHours(db: Database) {
  const rows = [
    { label: 'Monday – Thursday', time_text: '[ hours ]' },
    { label: 'Friday', time_text: '[ hours ]' },
    { label: 'Saturday', time_text: '[ hours ]' },
    { label: 'Sunday', time_text: '[ hours ]' },
  ];
  const stmt = db.prepare(
    `INSERT INTO opening_hours (label, time_text, position) VALUES (@label, @time_text, @position)`,
  );
  rows.forEach((r, i) => stmt.run({ ...r, position: i }));
}

function seedSettings(db: Database) {
  const settings: Record<string, string> = {
    brand_name: 'Riverwalk',
    brand_suffix: 'Coffee Roasters',
    accent: '#5E6E52',
    hero_seconds: '6',
    show_placeholders: 'true',
    tagline: 'Specialty coffee · Chattanooga, Tennessee',
    intro:
      "A roastery and café on Chattanooga's riverfront — small-batch coffee, brewed slowly and served across the counter.",
    address_line1: '[ street address ]',
    address_line2: 'Chattanooga, TN [ zip ]',
    city: 'Chattanooga, TN',
    phone: '[ phone ]',
    email: '[ email ]',
    hours_summary: 'Mon–Sun [ hours ]',
    hours_note: 'Opening hours to be confirmed',
    directions: '[ Directions and parking information to be supplied by Riverwalk. ]',
    map_note: 'Interactive map added once the address is confirmed',
    story_lead:
      'Placeholder opening paragraph — the founding of Riverwalk Coffee Roasters, in Riverwalk\u2019s own account.',
    story_body:
      'Placeholder body copy. This block holds the narrative: why the roastery is where it is, what the first years looked like, and what the team wants guests to know. Replace with supplied text; no claims are asserted here.',
    philosophy_intro:
      'Placeholder for the roasting approach: sourcing decisions, batch size, profile development and cupping routine — written from Riverwalk\u2019s supplied notes.',
    review_quote:
      'Customer review placeholder — a verified quote from a Riverwalk guest will be placed here.',
    review_author: '[ reviewer name ]',
    review_source: 'Source to be confirmed',
    roastery_body:
      'Riverwalk roasts on site and brews what it roasts. The full account of the roasting approach — sourcing, batch sizes, profiles and the people behind them — is written with the Riverwalk team.',
  };

  const stmt = db.prepare(
    `INSERT INTO site_settings (key, value) VALUES (@key, @value)`,
  );
  Object.entries(settings).forEach(([key, value]) => stmt.run({ key, value }));
}
