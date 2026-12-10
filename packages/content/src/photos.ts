/**
 * Stock photos used across web and mobile. All are free under the Unsplash License or the Pexels License
 * (commercial use allowed, no attribution required). Hotlinked from the providers' CDNs, which resize per request.
 * `page` is the photo's own page, kept so each image can be traced back to its source and licence.
 */
export interface Photo {
  /** Full CDN URL without query string. */
  src: string;
  page: string;
}

const u = (id: string, page: string): Photo => ({ src: `https://images.unsplash.com/${id}`, page: `https://unsplash.com/photos/${page}` });

export const PHOTOS = {
  plantNight: u('photo-1768128834332-7d3479c8d634', 'M2PPBz3p5a8'),
  plantReflection: u('photo-1768128834456-0bb2432f727a', '9MlYyjDUs_s'),
  granules: u('photo-1586013286823-5ba3576ea8d2', 'ooxMySOfRRU'),
  moldingLine: u('photo-1730705788367-dbd288c40ee7', 'IWJNXtezL2I'),
  productionLine: u('photo-1716191300020-b52dec5b70a8', 'ERXFD4jLpJc'),
  resinSacks: u('photo-1785900976288-31f0f42a7364', 'uyeaVweMYKE'),
  testLab: u('photo-1764835711461-117d67799a7d', 'lD_jCagLrys'),
  molecule: u('photo-1771015138302-b87d00115bda', '6Qd7nnV8ywM'),
  hexagons: u('photo-1758110197549-7e94845ad04b', 'IvuwtPRj3J4'),
  recyclingBales: u('photo-1757904257878-5aa64279086d', '-gPHsfesHWM'),
  masterbatch: { src: 'https://images.pexels.com/photos/38741337/pexels-photo-38741337.jpeg', page: 'https://www.pexels.com/photo/colorful-plastic-pellets-on-white-background-38741337/' },
  carInterior: u('photo-1758411897888-3ca658535fdf', '2gybIHnDHd8'),
  bottles: u('photo-1571727153934-b9e0059b7ab2', '-4bD2p5zbdA'),
  cables: u('photo-1517373116369-9bdb8cdc9f62', 'l090uFWoPaI'),
  syringe: u('photo-1666446224369-2783384adf02', 'WRx5ZxwHh4k'),
  pipes: u('photo-1737505599025-836fce14b071', 'j3DBXTnMnCc'),
  containers: u('photo-1576729388723-8699e1a2bb23', 'F2JwUVuRz2I'),
  gears: u('photo-1704109505135-fa76ea671525', 'GNlLdPeFh2E'),
  spools: u('photo-1760818072388-4604d5cb39ac', 'P2OTSZtU6jE'),
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

/** Resized CDN URL for a photo, `w` CSS pixels wide (Unsplash and Pexels both take `w`). */
export function photoUrl(key: PhotoKey, w: number): string {
  const { src } = PHOTOS[key];
  return src.includes('pexels.com') ? `${src}?auto=compress&cs=tinysrgb&w=${w}` : `${src}?w=${w}&q=75&fm=jpg&fit=crop&auto=format`;
}

export const MARKET_PHOTOS: Record<'automotive' | 'packaging' | 'electrical' | 'medical' | 'construction' | 'consumer' | 'industrial' | 'textile', PhotoKey> = {
  automotive: 'carInterior',
  packaging: 'bottles',
  electrical: 'cables',
  medical: 'syringe',
  construction: 'pipes',
  consumer: 'containers',
  industrial: 'gears',
  textile: 'spools',
};

export const FAMILY_PHOTOS: Record<string, PhotoKey> = {
  'commodity-plastics': 'bottles',
  'engineering-plastics': 'gears',
  'high-performance-polymers': 'plantReflection',
  thermosets: 'molecule',
  elastomers: 'productionLine',
  biopolymers: 'granules',
};
