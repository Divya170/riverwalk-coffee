/**
 * Single entry point for every backend call. Keeps URL building, query
 * serialisation and error normalisation out of the components.
 */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export class ApiError extends Error {
  status: number;
  /** Field-level validation errors, when the server returns a 422. */
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

function buildUrl(path: string, query?: Query) {
  const url = new URL(
    `${API_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`,
    // Base is only used when API_URL is relative.
    typeof window === 'undefined' ? 'http://localhost' : window.location.origin,
  );
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return API_URL.startsWith('http') ? url.toString() : `${url.pathname}${url.search}`;
}

async function request<T>(path: string, options: RequestInit & { query?: Query } = {}): Promise<T> {
  const { query, ...init } = options;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers || {}),
      },
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(
      'We could not reach the server. Check your connection and try again.',
      0,
    );
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed (${response.status})`,
      response.status,
      payload?.errors || {},
    );
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>(path, { method: 'GET', query }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body ?? {}) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body ?? {}) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

/* ---------------------------------------------------------------- *
 * Endpoint helpers — one per screen, mirroring the backend surface.
 * ---------------------------------------------------------------- */

export const endpoints = {
  layout: () => api.get<LayoutData>('site/layout'),
  home: () => api.get<HomePageData>('site/pages/home'),
  coffeePage: (q: { roast?: string; brew?: string; search?: string }) =>
    api.get<CoffeePageData>('site/pages/coffee', q),
  coffee: (idOrSlug: string | number) => api.get<Coffee>(`coffees/${idOrSlug}`),
  menuPage: (q: { category?: string; search?: string }) =>
    api.get<MenuPageData>('site/pages/menu', q),
  about: () => api.get<AboutPageData>('site/pages/about'),
  galleryPage: (q: { tag?: string; search?: string }) =>
    api.get<GalleryPageData>('site/pages/gallery', q),
  visit: () => api.get<VisitPageData>('site/pages/visit'),
  sendMessage: (body: { name: string; email: string; message: string; sourcePage?: string }) =>
    api.post<{ success: boolean }>('messages', body),
};

/* ------------------------------- types ------------------------------- */

export interface Settings extends Record<string, string> {}

export interface NavItem {
  key: string;
  label: string;
  href: string;
  num?: string;
  primary?: boolean;
}

export interface LayoutData {
  settings: Settings;
  navigation: { primary: NavItem[]; all: NavItem[] };
  year: number;
  showPlaceholders: boolean;
}

export interface Coffee {
  id: number;
  slug: string;
  num: string;
  name: string;
  roastLevel: string;
  brewMethods: string[];
  notes: string;
  blurb: string;
  brewing: string;
  origin: string;
  process: string;
  elevation: string;
  imageSlot: string;
  imageAlt: string;
  featured: boolean;
  specs: { key: string; label: string; value: string }[];
}

export interface MenuItem {
  id: number;
  n: string;
  name: string;
  description: string;
  priceLabel: string;
  seasonal: boolean;
}

export interface MenuCategory {
  id: number;
  slug: string;
  name: string;
  note: string;
  items: MenuItem[];
  itemCount: number;
}

export interface GalleryItem {
  id: number;
  tag: string;
  caption: string;
  ratio: string;
  wide: boolean;
  imageSlot: string;
  imageAlt: string;
}

export interface ContentItem {
  id: number;
  n?: string;
  name?: string;
  title?: string;
  role?: string;
  body?: string;
  spec?: string;
  meta?: string;
  caption?: string;
  label?: string;
  timeText?: string;
  priceLabel?: string;
  ratio?: string;
  imageSlot?: string;
  imageAlt?: string;
}

export interface HomePageData {
  settings: Settings;
  heroSlides: ContentItem[];
  featuredCoffee: Coffee | null;
  highlightCoffees: Coffee[];
  menu: MenuCategory[];
  products: ContentItem[];
  atmosphere: ContentItem[];
  hours: ContentItem[];
}

export interface CoffeePageData {
  settings: Settings;
  items: Coffee[];
  total: number;
  count: number;
  filters: { roastLevels: string[]; brewMethods: string[] };
  applied: { roast: string; brew: string; search: string };
  brewGuides: ContentItem[];
}

export interface MenuPageData {
  settings: Settings;
  categories: MenuCategory[];
  totalItems: number;
}

export interface AboutPageData {
  settings: Settings;
  philosophy: ContentItem[];
  team: ContentItem[];
}

export interface GalleryPageData {
  settings: Settings;
  items: GalleryItem[];
  total: number;
  count: number;
  tags: string[];
  applied: { tag: string; search: string };
}

export interface VisitPageData {
  settings: Settings;
  hours: ContentItem[];
}
