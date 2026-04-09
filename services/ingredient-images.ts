import { ImageSourcePropType } from "react-native";

function normalizeTR(s: string): string {
  return s
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/İ/gi, "i")
    .replace(/i̇/g, "i");
}

const FALLBACK = require("../assets/ingredients/fallback.jpg");

const INGREDIENT_IMAGES: Record<string, ImageSourcePropType> = {
  // ── Yağlar ────────────────────────────────────────────
  "aycicek yagi":  require("../assets/ingredients/aycicek-yagi.jpg"),
  zeytinyagi:      require("../assets/ingredients/zeytinyagi.jpg"),
  tereyagi:        require("../assets/ingredients/tereyagi.jpg"),
  // ── Etler ─────────────────────────────────────────────
  "kirmizi et":    require("../assets/ingredients/kirmizi-et.jpg"),
  "beyaz et":      require("../assets/ingredients/beyaz-et.jpg"),
  tavuk:           require("../assets/ingredients/tavuk.jpg"),
  // ── Sebzeler ──────────────────────────────────────────
  sogan:           require("../assets/ingredients/sogan.jpg"),
  domates:         require("../assets/ingredients/domates.jpg"),
  biber:           require("../assets/ingredients/biber.jpg"),
  patates:         require("../assets/ingredients/patates.jpg"),
  havuc:           require("../assets/ingredients/havuc.jpg"),
  patlican:        require("../assets/ingredients/patlican.jpg"),
  kabak:           require("../assets/ingredients/kabak.jpg"),
  sarimsak:        require("../assets/ingredients/sarimsak.jpg"),
  maydanoz:        require("../assets/ingredients/maydanoz.jpg"),
  // ── Bakliyat ──────────────────────────────────────────
  nohut:           require("../assets/ingredients/nohut.jpg"),
  fasulye:         require("../assets/ingredients/fasulye.jpg"),
  mercimek:        require("../assets/ingredients/mercimek.jpg"),
  // ── Tahıllar ──────────────────────────────────────────
  pirinc:          require("../assets/ingredients/pirinc.jpg"),
  bulgur:          require("../assets/ingredients/bulgur.jpg"),
  "bal kabagi":    require("../assets/ingredients/bal-kabagi.jpg"),
  makarna:         require("../assets/ingredients/makarna.jpg"),
  // ── Süt Ürünleri ──────────────────────────────────────
  sut:             require("../assets/ingredients/sut.jpg"),
  yogurt:          require("../assets/ingredients/yogurt.jpg"),
  peynir:          require("../assets/ingredients/peynir.jpg"),
  yumurta:         require("../assets/ingredients/yumurta.jpg"),
  // ── Baharatlar ────────────────────────────────────────
  salca:           require("../assets/ingredients/salca.jpg"),
  // ── Meyveler ──────────────────────────────────────────
  limon:           require("../assets/ingredients/limon.jpg"),
};

const CATEGORY_INGREDIENT_IMAGES: Record<string, ImageSourcePropType> = {
  // Turkish names (after V13 migration)
  "Yağlar":        require("../assets/ingredients/zeytinyagi.jpg"),
  "Etler":         require("../assets/ingredients/kirmizi-et.jpg"),
  "Sebzeler":      require("../assets/ingredients/domates.jpg"),
  "Baklagiller":   require("../assets/ingredients/nohut.jpg"),
  "Bakliyat":      require("../assets/ingredients/nohut.jpg"),
  "Tahıllar":      require("../assets/ingredients/pirinc.jpg"),
  "Süt Ürünleri":  require("../assets/ingredients/yogurt.jpg"),
  "Baharatlar":    require("../assets/ingredients/salca.jpg"),
  "Meyveler":      require("../assets/ingredients/limon.jpg"),
  // ASCII fallback aliases
  "Yaglar":        require("../assets/ingredients/zeytinyagi.jpg"),
  "Tahillar":      require("../assets/ingredients/pirinc.jpg"),
  "Sut Urunleri":  require("../assets/ingredients/yogurt.jpg"),
};

function findIngredientLocal(name: string): ImageSourcePropType | null {
  const norm = normalizeTR(name.trim());
  if (INGREDIENT_IMAGES[norm]) return INGREDIENT_IMAGES[norm];
  for (const [key, img] of Object.entries(INGREDIENT_IMAGES)) {
    if (norm.includes(key) || key.includes(norm)) return img;
  }
  return null;
}

function findIngredientCategoryImage(categoryName: string): ImageSourcePropType | null {
  if (CATEGORY_INGREDIENT_IMAGES[categoryName]) return CATEGORY_INGREDIENT_IMAGES[categoryName];
  const norm = normalizeTR(categoryName);
  for (const [key, img] of Object.entries(CATEGORY_INGREDIENT_IMAGES)) {
    if (normalizeTR(key) === norm) return img;
  }
  return null;
}

export function getIngredientImage(
  ingredientName: string,
  categoryName?: string
): ImageSourcePropType {
  const matched = findIngredientLocal(ingredientName);
  if (matched) return matched;
  if (categoryName) {
    const catImg = findIngredientCategoryImage(categoryName);
    if (catImg) return catImg;
  }
  return FALLBACK;
}

export function getIngredientCategoryImage(categoryName: string): ImageSourcePropType {
  return findIngredientCategoryImage(categoryName) || FALLBACK;
}

export { FALLBACK as INGREDIENT_FALLBACK };
