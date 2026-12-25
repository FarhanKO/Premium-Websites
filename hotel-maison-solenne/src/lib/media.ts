// Photography: Unsplash (free licence). Film: Pexels (free licence), re-encoded for the web.

const u = (id: string) => `https://images.unsplash.com/${id}`;

export const img = {
  // the house
  cliffside: u("photo-1788625479879-b549ea813815"),
  facade: u("photo-1775896732714-d540d13884f8"),
  arcade: u("photo-1661091951317-c57351f896b7"),
  colonnade: u("photo-1519674921880-e784bc34ebd4"),
  salon: u("photo-1742844552700-3926862c5311"),
  gardenSalon: u("photo-1781962479780-b910226837a3"),
  louisChairs: u("photo-1569318950078-8b062ca50532"),
  chandelier: u("photo-1509437142917-63dfe86dcbec"),
  doorman: u("photo-1770739576489-cd201676b898"),
  cypress: u("photo-1758066241649-004d5ea9af93"),
  terracedGarden: u("photo-1766256111797-a85b7ae50881"),
  windowShadow: u("photo-1529047033375-f402d3da24ca"),

  // rooms
  whiteRoom: u("photo-1595268396332-9af381e5935e"),
  fourPoster: u("photo-1618296778887-7924838508a2"),
  creamRoom: u("photo-1698927100805-2a32718a7e05"),
  latticeRoom: u("photo-1731336250970-dc942b5e0746"),
  chandelierRoom: u("photo-1616594039964-ae9021a400a0"),
  sunlitBed: u("photo-1606796913825-2b02883605e9"),
  pillows: u("photo-1601276174812-63280a55656e"),
  parisWindow: u("photo-1644589104114-41ea93fc02e7"),
  sheers: u("photo-1519710889408-a67e1c7e0452"),
  breakfastBed: u("photo-1674042385136-28d23ca038ef"),
  robes: u("photo-1780571525506-67e3bb9ca947"),
  archBath: u("photo-1723006289522-80d4884006fe"),
  palmBath: u("photo-1507652313519-d4e9174996dd"),
  marbleBath: u("photo-1744025098626-66c0b9cb1ba8"),

  // sea and terraces
  openWindowSea: u("photo-1696854649609-1fd6e5abf87f"),
  balconyIron: u("photo-1714919286244-6f3f6cce6e65"),
  balustrade: u("photo-1689717887631-088197cdc2ca"),
  whiteTerrace: u("photo-1711121664964-74f29b8d6f63"),
  seaLedge: u("photo-1569788595991-2bd50f9583f0"),
  roofSea: u("photo-1631137467894-9de6b76c6fb5"),
  infinityPool: u("photo-1766214573285-1b3df1b0a980"),
  cliffPool: u("photo-1766214573274-f31f935eda13"),
  duskPool: u("photo-1622816951464-df6fc7ab2ced"),
  hillPool: u("photo-1603995393909-9af9bb3e7617"),
  palmsDusk: u("photo-1724618702364-8cde016bda22"),
  swimmer: u("photo-1562407132-e23789f81bb7"),
  cliffs: u("photo-1785861834949-1e4262249631"),
  turquoiseCoast: u("photo-1749036856868-d8f81ed0a028"),

  // table
  plateFish: u("photo-1676471926534-d5c9771909fa"),
  plateSalmon: u("photo-1689672235501-6dc1e56d454c"),
  wineDark: u("photo-1750943036999-81e666b2296c"),
  tableSet: u("photo-1731941465921-eb4285693713"),
  saucePour: u("photo-1663530761401-15eefb544889"),
  cocktail: u("photo-1750124933194-e021f47b5f8b"),
  barDoor: u("photo-1790611180279-fe5a0c942797"),
  champagneCoupe: u("photo-1786367242321-756c9de33cd2"),

  // spa
  massage: u("photo-1544161515-4ab6ce6db874"),
  waterFeature: u("photo-1603077864615-538e955d1ad1"),

  // experiences
  riva: u("photo-1567599672391-17b31d92e431"),
  motorboat: u("photo-1790609392894-2b9075f8e57e"),
  vineyard: u("photo-1567072629554-20e689de2400"),
  lavender: u("photo-1600759487717-62bbb608106e"),
  perfume: u("photo-1622618991746-fe6004db3a47"),
  tennis: u("photo-1620742820748-87c09249a72a"),
};

export const film = {
  coast: { src: "/media/coast.mp4", poster: "/media/coast.jpg" },
  riviera: { src: "/media/riviera.mp4", poster: "/media/riviera.jpg" },
  kitchen: { src: "/media/kitchen.mp4", poster: "/media/kitchen.jpg" },
  champagne: { src: "/media/champagne.mp4", poster: "/media/champagne.jpg" },
  shade: { src: "/media/shade.mp4", poster: "/media/shade.jpg" },
};

/** Right-sized Unsplash URL for places that can't use next/image (CSS backgrounds, WebGL textures). */
export function sized(src: string, width: number, height?: number) {
  // photos uploaded in the admin are served as they are
  if (!src.startsWith("https://images.unsplash.com")) return src;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  if (height) url.searchParams.set("h", String(height));
  url.searchParams.set("q", "72");
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}
