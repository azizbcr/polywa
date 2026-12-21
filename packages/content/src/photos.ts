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
  // Added 2026-12-21: shop-floor, lab, quality and recycling scenes (all Unsplash License, checked by eye).
  injectionOperator: u('photo-1675109786596-0c20239ad292', 'lux0psvZGLU'),
  corrugatedPipes: u('photo-1684667273934-e5d39307eeae', 'kZ6jKH_Bozo'),
  corrugatedPipesRed: u('photo-1529269421632-e9253d14d3a9', 'La0zvVazbb0'),
  moldedParts: u('photo-1700727448558-ba9c085d38f8', 'ykfs9Wds04s'),
  moldedHousing: u('photo-1625465404484-448f58e5c5d9', 'Epi5exvDtkU'),
  moldedBezel: u('photo-1625465837903-0e4d77bcc467', '-RsSZVGdIj0'),
  mould: u('photo-1676646606766-f8325cac7faf', 'FizNN4mzOA0'),
  bottleRows: u('photo-1536939459926-301728717817', 'OTDyDgPoJ_0'),
  caps: u('photo-1637730177972-0bb1d3a05c43', 'Qtj5RYq10vA'),
  capsCage: u('photo-1642631171488-23d631eba638', '6ZGEQb-CxIo'),
  petBales: u('photo-1591193686104-fddba4d0e4d8', 'ywVgG0lDbOk'),
  crates: u('photo-1704367630545-a58d4b41b92f', 'Wf0xSeCrtsE'),
  lineBright: u('photo-1717386255773-1e3037c81788', 'pWUyHVJgLhg'),
  controlPanel: u('photo-1717386255773-a456c611dc4e', '_XDK4naBbgw'),
  assemblyLine: u('photo-1700727448686-b314cb5f9948', 'XBWF6_TEsFM'),
  caliper: u('photo-1758873263563-5ba4aa330799', '_luiFaaZU6k'),
  labScientist: u('photo-1581093577421-f561a654a353', '8yS04veb1TQ'),
  labBench: u('photo-1602052577122-f73b9710adba', '_9xRHrMOjeg'),
  microscope: u('photo-1614308459036-779d0dfe51ff', 'fN6K30xtiKE'),
  testingMachine: u('photo-1774638900399-e5fcec47e4d5', 'VsEBqJ7NNtM'),
  printer3d: u('photo-1739169294333-e73c270e90e8', 'GtxvHstHOP0'),
  refinery: u('photo-1786532852011-443cba5dc9fe', 'Wb4vcBqyGT8'),
  plantNightLit: u('photo-1768128834406-f5b1b962af9d', 'qObu9oxpjSs'),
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
  'commodity-plastics': 'caps',
  'engineering-plastics': 'moldedHousing',
  'high-performance-polymers': 'plantReflection',
  thermosets: 'molecule',
  elastomers: 'productionLine',
  biopolymers: 'granules',
};
