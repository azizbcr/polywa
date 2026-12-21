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
  // "Ne üretilir" product cards on the process pages (2026-12-21)
  pvcWindow: u('photo-1730718934488-2857906d23d2', 'cCSw683LV1E'),
  acrylicPanels: u('photo-1786396965362-6567b3f850ab', '7wclIh8LGas'),
  plasticBag: u('photo-1597348989645-46b190ce4918', 'nnlRR2NF2ko'),
  plasticWrap: u('photo-1742279157285-36d90b058fdf', '-tFxHwKVWCc'),
  takeaway: u('photo-1597317292822-d0fa5be43aea', 'D0FWHT-eW_I'),
  clearBowls: u('photo-1569420077790-afb136b3bb8c', 'CJdZ800-Fbs'),
  clearCups: u('photo-1521913728990-c534455c5454', 'n2jBqgOQ5bM'),
  jerrycans: u('photo-1547751550-50f3f7125b8e', 'mNXZrNN1tKQ'),
  toyCar: u('photo-1602507007739-74db4eccac5c', '14bdf88GFD8'),
  blister: u('photo-1762328494465-274a63177884', 'dWUCuIEKjeg'),
  fridges: u('photo-1716193696093-9c54b6a290e5', 'fS1RwhY3Ytk'),
  kayak: u('photo-1588472235276-7638965471e2', 'uknf_4Umtqc'),
  slides: u('photo-1695730496714-fdc40f55dc99', 'nROpAnyuPcs'),
  roadBarriers: u('photo-1787630551765-89b52eb29b5f', '-dKg3cvWoVo'),
  waterTanks: u('photo-1787672358293-7d58b1fc2d6c', 'cB5sjd8PC18'),
  engineBay: u('photo-1781751420178-1d8467d81ff4', '15rs3j7w7PE'),
  rubberRings: u('photo-1719212752790-fb82dd11de88', 'CFd1AiQEWzo'),
  breakers: u('photo-1576446470246-499c738d1c8e', 'oj1zW_PNI4k'),
  breakersRow: u('photo-1780444745115-a58369e913ee', 'HrPtg-HH6_k'),
  brake: u('photo-1760317890314-e964ffd7e6a6', 'vS2shmNei2E'),
  truck: u('photo-1601584115197-04ecc0da31d7', 'GBVDilE8yvI'),
  chip: u('photo-1494083306499-e22e4a457632', 'S4jSvcHYcOs'),
  copperCoil: u('photo-1707409464255-e78eb873298a', 'TqueZSSAloY'),
  carbonFabric: u('photo-1637004732258-4b792ce8f474', 'XKvXTRi_13g'),
  boatHull: u('photo-1685720543561-6eb5ebd7c5f6', '49nBGjybFq0'),
  windTurbine: u('photo-1619697101606-7c092a8e6281', 'DzCY1gDGomw'),
  planeWing: u('photo-1603277103691-756354934c2d', 'UyvVGKtNuig'),
  carBodyLine: u('photo-1777383975764-bec6f5cabf00', 'EyqUxJuOb1Q'),
  // Defect pages: where the defect forms (2026-12-21)
  feedHopper: u('photo-1652785099864-1c6fd016c950', 'XE9-M_-2Qms'),
  extruderHead: u('photo-1768737180431-9b986c7dd1e2', 'Ib71Uju1v5w'),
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
