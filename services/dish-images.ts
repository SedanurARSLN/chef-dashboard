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

const FALLBACK = require("../assets/dishes/fallback.jpg");

const DISH_IMAGES: Record<string, ImageSourcePropType> = {
  "ezogelin corbasi": require("../assets/dishes/ezogelin-corbasi.jpg"),
  "mercimek corbasi": require("../assets/dishes/mercimek-corbasi.jpg"),
  "kelle paca": require("../assets/dishes/kelle-paca.jpg"),
  "tirnak pasa": require("../assets/dishes/tirnak-pasa.jpg"),
  "iskembe corbasi": require("../assets/dishes/iskembe-corbasi.jpg"),
  "tavuk suyu corbasi": require("../assets/dishes/tavuk-suyu-corbasi.jpg"),
  haslama: require("../assets/dishes/haslama.jpg"),
  "karisik paca": require("../assets/dishes/karisik-paca.jpg"),
  sarma: require("../assets/dishes/sarma.jpg"),
  "biber dolma": require("../assets/dishes/biber-dolma.jpg"),
  "dana kaburga": require("../assets/dishes/dana-kaburga.jpg"),
  "parmak kebap": require("../assets/dishes/parmak-kebap.jpg"),
  kofte: require("../assets/dishes/kofte.jpg"),
  "kuru fasulye": require("../assets/dishes/kuru-fasulye.jpg"),
  kavurma: require("../assets/dishes/kavurma.jpg"),
  "kuzu incik": require("../assets/dishes/kuzu-incik.jpg"),
  "acili kebap": require("../assets/dishes/acili-kebap.jpg"),
  ciger: require("../assets/dishes/ciger.jpg"),
  guvec: require("../assets/dishes/guvec.jpg"),
  "tavuk sote": require("../assets/dishes/tavuk-sote.jpg"),
  doner: require("../assets/dishes/doner.jpg"),
  iskender: require("../assets/dishes/iskender.jpg"),
  pilav: require("../assets/dishes/pilav.jpg"),
  kadayif: require("../assets/dishes/kadayif.jpg"),
  sutlac: require("../assets/dishes/sutlac.jpg"),
  "kabak tatlisi": require("../assets/dishes/kabak-tatlisi.jpg"),
  cacik: require("../assets/dishes/cacik.jpg"),
  salata: require("../assets/dishes/salata.jpg"),
  "coban salata": require("../assets/dishes/salata.jpg"),
};

const CATEGORY_IMAGES: Record<string, ImageSourcePropType> = {
  // Turkish names (after V12 migration)
  "Çorbalar":      require("../assets/dishes/ezogelin-corbasi.jpg"),
  "Ana Yemekler":  require("../assets/dishes/parmak-kebap.jpg"),
  "Tatlılar":      require("../assets/dishes/kadayif.jpg"),
  "Garnitürler":   require("../assets/dishes/pilav.jpg"),
  "Salatalar":     require("../assets/dishes/salata.jpg"),
  "Döner":         require("../assets/dishes/doner.jpg"),
  "Extralar":      require("../assets/dishes/cacik.jpg"),
  // ASCII fallback aliases (before migration)
  "Corbalar":      require("../assets/dishes/ezogelin-corbasi.jpg"),
  "Tatlilar":      require("../assets/dishes/kadayif.jpg"),
  "Garniturler":   require("../assets/dishes/pilav.jpg"),
  "Doner":         require("../assets/dishes/doner.jpg"),
};

function findDishLocal(name: string): ImageSourcePropType | null {
  const norm = normalizeTR(name.trim());
  if (DISH_IMAGES[norm]) return DISH_IMAGES[norm];
  for (const [key, img] of Object.entries(DISH_IMAGES)) {
    if (norm.includes(key) || key.includes(norm)) return img;
  }
  return null;
}

function findCategoryImage(categoryName: string): ImageSourcePropType | null {
  if (CATEGORY_IMAGES[categoryName]) return CATEGORY_IMAGES[categoryName];
  // Try normalized key lookup as fallback
  const norm = normalizeTR(categoryName);
  for (const [key, img] of Object.entries(CATEGORY_IMAGES)) {
    if (normalizeTR(key) === norm) return img;
  }
  return null;
}

export function getDishImage(
  dishName: string,
  categoryName?: string
): ImageSourcePropType {
  const matched = findDishLocal(dishName);
  if (matched) return matched;
  if (categoryName) {
    const catImg = findCategoryImage(categoryName);
    if (catImg) return catImg;
  }
  return FALLBACK;
}

export function getCategoryImage(
  categoryName: string
): ImageSourcePropType {
  return findCategoryImage(categoryName) || FALLBACK;
}

export { FALLBACK };
