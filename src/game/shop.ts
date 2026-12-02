export interface ShopOutfit {
  id: string;
  name: string;
  description: string;
  price: number;
  color: string;
  accent: string;
}

export const SHOP_OUTFITS: ShopOutfit[] = [
  { id: "outfit_coastal", name: "Coastal Explorer", description: "A relaxed sea-blue travel outfit.", price: 120, color: "#397c91", accent: "#e4c58e" },
  { id: "outfit_heritage", name: "Lanternwick Heritage", description: "A warm earth-tone market look.", price: 180, color: "#9a6848", accent: "#d8b77d" },
  { id: "outfit_highland", name: "Cedar Highland", description: "A practical green outfit for the hills.", price: 240, color: "#58734e", accent: "#d7d0b1" },
];

export const DEFAULT_OUTFIT_ID = "outfit_default";
export const VALID_OUTFIT_IDS = [DEFAULT_OUTFIT_ID, ...SHOP_OUTFITS.map((outfit) => outfit.id)];
