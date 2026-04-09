const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80";

// All URLs below are verified free Unsplash images
const KNOWN_INGREDIENTS: Record<string, string> = {
  "ayçiçek yağı":
    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80",
  zeytinyağı:
    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80",
  soğan:
    "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80",
  domates:
    "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=800&q=80",
  "kırmızı et":
    "https://images.unsplash.com/photo-1448907503123-67254d59ca4f?auto=format&fit=crop&w=800&q=80",
  "beyaz et":
    "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=800&q=80",
  tavuk:
    "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=800&q=80",
  nohut:
    "https://images.unsplash.com/photo-1729655107066-996994014655?auto=format&fit=crop&w=800&q=80",
  fasulye:
    "https://images.unsplash.com/photo-1613728913084-090a0d106c3a?auto=format&fit=crop&w=800&q=80",
  mercimek:
    "https://images.unsplash.com/photo-1764573464925-da17a9f796d4?auto=format&fit=crop&w=800&q=80",
  biber:
    "https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?auto=format&fit=crop&w=800&q=80",
  patates:
    "https://images.unsplash.com/photo-1566055803687-0665ef48df90?auto=format&fit=crop&w=800&q=80",
  havuç:
    "https://images.unsplash.com/photo-1447175008436-054170c2e979?auto=format&fit=crop&w=800&q=80",
  patlıcan:
    "https://images.unsplash.com/photo-1533213520888-6aa83d71cc24?auto=format&fit=crop&w=800&q=80",
  kabak:
    "https://images.unsplash.com/photo-1563252722-6434563a985d?auto=format&fit=crop&w=800&q=80",
  sarımsak:
    "https://images.unsplash.com/photo-1503097325940-ae094fdb97ba?auto=format&fit=crop&w=800&q=80",
  pirinç:
    "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
  bulgur:
    "https://images.unsplash.com/photo-1673158190776-6970d0dcb2cc?auto=format&fit=crop&w=800&q=80",
  "bal kabağı":
    "https://images.unsplash.com/photo-1533924049770-7c32435557c5?auto=format&fit=crop&w=800&q=80",
  makarna:
    "https://images.unsplash.com/photo-1551462147-37885acc36f1?auto=format&fit=crop&w=800&q=80",
  un:
    "https://images.unsplash.com/photo-1627485937980-221c8bc3c964?auto=format&fit=crop&w=800&q=80",
  şeker:
    "https://images.unsplash.com/photo-1581268003018-e30a5baa781c?auto=format&fit=crop&w=800&q=80",
  tuz:
    "https://images.unsplash.com/photo-1518110925495-5fe2c8f2be87?auto=format&fit=crop&w=800&q=80",
  süt:
    "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80",
  yoğurt:
    "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
  peynir:
    "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=800&q=80",
  yumurta:
    "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80",
  salça:
    "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=800&q=80",
  limon:
    "https://images.unsplash.com/photo-1590502593747-42a996133562?auto=format&fit=crop&w=800&q=80",
  maydanoz:
    "https://images.unsplash.com/photo-1535189487909-a262ad10c165?auto=format&fit=crop&w=800&q=80",
  tereyağı:
    "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80",
};

// Turkish character normalizer for robust matching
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

const KNOWN_DISHES: Record<string, string> = {
  // ─── ÇORBALAR ─────────────────────────────────────────
  "ezogelin corbasi":
    "https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?auto=format&fit=crop&w=800&q=80",
  "mercimek corbasi":
    "https://images.unsplash.com/photo-1510431198580-7727c9fa1e3a?auto=format&fit=crop&w=800&q=80",
  "kelle paca":
    "https://images.unsplash.com/photo-1583577612013-4ac7cc9b253e?auto=format&fit=crop&w=800&q=80",
  "tirnak pasa":
    "https://images.unsplash.com/photo-1605909388460-74ec8b204127?auto=format&fit=crop&w=800&q=80",
  "iskembe corbasi":
    "https://images.unsplash.com/photo-1705088294904-c17a2205c1e3?auto=format&fit=crop&w=800&q=80",
  "tavuk suyu corbasi":
    "https://images.unsplash.com/photo-1603105037880-880cd4f8395f?auto=format&fit=crop&w=800&q=80",
  haslama:
    "https://images.unsplash.com/photo-1534939561126-855b8675edd7?auto=format&fit=crop&w=800&q=80",
  "karisik paca":
    "https://images.unsplash.com/photo-1547928576-a4a33237cbc3?auto=format&fit=crop&w=800&q=80",
  // ─── ANA YEMEKLER ────────────────────────────────────
  sarma:
    "https://images.unsplash.com/photo-1636141186543-476c0defe0f0?auto=format&fit=crop&w=800&q=80",
  "biber dolma":
    "https://images.unsplash.com/photo-1673646960062-9aeb2188335f?auto=format&fit=crop&w=800&q=80",
  "dana kaburga":
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  "parmak kebap":
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
  kofte:
    "https://images.unsplash.com/photo-1598511726623-d2e9996892f0?auto=format&fit=crop&w=800&q=80",
  "kuru fasulye":
    "https://images.unsplash.com/photo-1698917467449-08bcd1d9014b?auto=format&fit=crop&w=800&q=80",
  kavurma:
    "https://images.unsplash.com/photo-1532636875304-0c89119d9b4d?auto=format&fit=crop&w=800&q=80",
  "kuzu incik":
    "https://images.unsplash.com/photo-1597652095092-624a1f2aa6b1?auto=format&fit=crop&w=800&q=80",
  "acili kebap":
    "https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=800&q=80",
  ciger:
    "https://images.unsplash.com/photo-1615385361723-9f4c2daf42f4?auto=format&fit=crop&w=800&q=80",
  guvec:
    "https://images.unsplash.com/photo-1608500218861-01091cdc501e?auto=format&fit=crop&w=800&q=80",
  "tavuk sote":
    "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80",
  // ─── DÖNER ────────────────────────────────────────────
  doner:
    "https://images.unsplash.com/photo-1596995804697-27d11d43652e?auto=format&fit=crop&w=800&q=80",
  iskender:
    "https://images.unsplash.com/photo-1565560665129-4831aa15206c?auto=format&fit=crop&w=800&q=80",
  pilav:
    "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
  // ─── TATLILAR ─────────────────────────────────────────
  kadayif:
    "https://images.unsplash.com/photo-1482930172332-2293d7138235?auto=format&fit=crop&w=800&q=80",
  sutlac:
    "https://images.unsplash.com/photo-1590055619273-44b5b6ce52e8?auto=format&fit=crop&w=800&q=80",
  "kabak tatlisi":
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80",
  // ─── EXTRALAR & SALATALAR ─────────────────────────────
  cacik:
    "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
  salata:
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
  "coban salata":
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
};

const CATEGORY_IMAGES: Record<string, string> = {
  Corbalar:
    "https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?auto=format&fit=crop&w=800&q=80",
  "Ana Yemekler":
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
  Tatlilar:
    "https://images.unsplash.com/photo-1482930172332-2293d7138235?auto=format&fit=crop&w=800&q=80",
  Garniturler:
    "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
  Salatalar:
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
  Doner:
    "https://images.unsplash.com/photo-1596995804697-27d11d43652e?auto=format&fit=crop&w=800&q=80",
  Extralar:
    "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
};

function findKnownDish(name: string): string | null {
  const norm = normalizeTR(name.trim());
  if (KNOWN_DISHES[norm]) return KNOWN_DISHES[norm];
  for (const [key, url] of Object.entries(KNOWN_DISHES)) {
    if (norm.includes(key) || key.includes(norm)) return url;
  }
  return null;
}

export function findDishImageSync(
  dishName: string,
  categoryName?: string
): string {
  const matched = findKnownDish(dishName);
  if (matched) return matched;
  if (categoryName && CATEGORY_IMAGES[categoryName])
    return CATEGORY_IMAGES[categoryName];
  return FALLBACK_IMAGE;
}

function findKnownImage(name: string): string | null {
  const norm = normalizeTR(name.trim());

  for (const [key, url] of Object.entries(KNOWN_INGREDIENTS)) {
    const normKey = normalizeTR(key);
    if (norm === normKey || norm.includes(normKey) || normKey.includes(norm)) {
      return url;
    }
  }

  return null;
}

export function findImageSync(name: string): string {
  return findKnownImage(name) || FALLBACK_IMAGE;
}

export async function searchIngredientImage(name: string): Promise<string> {
  const known = findKnownImage(name);
  if (known) return known;

  try {
    const query = encodeURIComponent(`${name} food`);
    const url = `https://source.unsplash.com/800x600/?${query}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok && res.url && res.url.includes("images.unsplash.com")) {
      return res.url;
    }

    return FALLBACK_IMAGE;
  } catch {
    return FALLBACK_IMAGE;
  }
}

export { FALLBACK_IMAGE };


