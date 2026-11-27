import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
let outFile = path.resolve(process.cwd(), ".next/amzn_fetch_latest.json");
const urls = [];

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--out" && args[i + 1]) {
    outFile = path.resolve(args[++i]);
  } else {
    urls.push(args[i]);
  }
}

if (urls.length === 0) {
  console.error("Usage: node fetch-amazon.mjs [--out <path>] <url1> [url2 ...]");
  process.exit(1);
}

function cleanHtmlText(str) {
  return str
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&rsquo;/g, "'")
    .replace(/&ndash;/g, "-")
    .replace(/&lrm;|&rlm;/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function computeStorePriceRupees(sourceRupees) {
  if (!sourceRupees || sourceRupees <= 0) return null;
  const markedUp = Math.ceil(sourceRupees * 1.2);
  if (markedUp <= 99) return 99;
  return Math.ceil((markedUp - 99) / 100) * 100 + 99;
}

async function fetchProduct(shortUrl) {
  const res = await fetch(shortUrl, {
    redirect: "follow",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "Accept-Language": "en-IN,en;q=0.9",
    },
  });
  const html = await res.text();
  const asinMatch =
    res.url.match(/\/dp\/([A-Z0-9]{10})/i) || html.match(/"ASIN"\s*:\s*"([A-Z0-9]{10})"/i);
  const asin = asinMatch ? asinMatch[1].toUpperCase() : null;

  const titleMatch =
    html.match(/id="productTitle"[^>]*>([\s\S]*?)<\/span>/i) ||
    html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? cleanHtmlText(titleMatch[1]) : "";

  const priceMatch =
    html.match(
      /class="a-price aok-align-center reinventPricePriceToPayMargin priceToPay"[\s\S]*?class="a-price-whole">([\d,]+)/i
    ) ||
    html.match(/class="a-price-whole">([\d,]+)/i) ||
    html.match(/"priceAmount"\s*:\s*([\d.]+)/i);
  const priceStr = priceMatch ? priceMatch[1].replace(/,/g, "") : "";
  const priceRupees = priceStr ? Number.parseFloat(priceStr) : null;

  const brandMatch =
    html.match(/id="bylineInfo"[^>]*>([\s\S]*?)<\/a>/i) ||
    html.match(/<th[^>]*>\s*Brand\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
  const brand = brandMatch ? cleanHtmlText(brandMatch[1]) : "";

  const bulletsBlock = html.match(/id="feature-bullets"[\s\S]*?<ul[^>]*>([\s\S]*?)<\/ul>/i);
  const bullets = [];
  if (bulletsBlock) {
    const liMatches = bulletsBlock[1].matchAll(
      /<li[^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>\s*<\/li>/gi
    );
    for (const m of liMatches) {
      const txt = cleanHtmlText(m[1]);
      if (txt && !txt.toLowerCase().includes("make sure this fits")) bullets.push(txt);
    }
  }

  let images = [];
  const colorImgMatch = html.match(
    /'colorImages'\s*:\s*\{\s*'initial'\s*:\s*(\[[\s\S]*?\])\s*\}/
  );
  if (colorImgMatch) {
    try {
      const parsed = JSON.parse(colorImgMatch[1]);
      images = parsed
        .map((p) => p.hiRes || p.large || (p.main && Object.keys(p.main)[0]))
        .filter(Boolean);
    } catch {
      // ignore parse fallback
    }
  }
  if (images.length < 2) {
    const altBlock = html.match(/id="altImages"[\s\S]*?<\/div>/i)?.[0] || "";
    const altUrls = [
      ...altBlock.matchAll(
        /https:\/\/m\.media-amazon\.com\/images\/I\/([A-Za-z0-9+_-]+)\.[^"'\s]+\.jpg/g
      ),
    ].map((m) => `https://m.media-amazon.com/images/I/${m[1]}._SL1100_.jpg`);
    const hiResMatches = [...html.matchAll(/"hiRes"\s*:\s*"(https:[^"]+)"/g)].map((m) => m[1]);
    images = [...new Set([...images, ...hiResMatches, ...altUrls])];
  }

  const specs = [];
  const rowRegex = /<tr[^>]*>\s*<th[^>]*>([\s\S]*?)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/gi;
  for (const m of html.matchAll(rowRegex)) {
    const k = cleanHtmlText(m[1]);
    const v = cleanHtmlText(m[2]);
    if (k && v && k.length < 60 && v.length < 180 && !k.toLowerCase().includes("customer reviews")) {
      specs.push({ label: k, value: v });
    }
  }

  const bcBlock = html.match(/id="wayfinding-breadcrumbs_feature_div"[\s\S]*?<\/div>/i);
  const breadcrumbs = [];
  if (bcBlock) {
    for (const m of bcBlock[0].matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi)) {
      breadcrumbs.push(cleanHtmlText(m[1]));
    }
  }

  const blocked =
    html.includes("Type the characters you see in this image") ||
    html.includes("api-services-support@amazon");

  return {
    shortUrl,
    finalUrl: res.url.split("?")[0],
    asin,
    blocked,
    status: res.status,
    title,
    brand,
    priceRupees,
    storePriceRupees: computeStorePriceRupees(priceRupees),
    breadcrumbs,
    bullets: bullets.slice(0, 8),
    specs: specs.slice(0, 20),
    images: [...new Set(images)].slice(0, 4).map((imgUrl, idx) => ({
      url: idx > 0 ? imgUrl.replace(/\._SL\d+_\./i, "._SL600_.") : imgUrl,
      quality: idx === 0 ? "hd" : "compact-600",
    })),
  };
}

const results = [];
for (let i = 0; i < urls.length; i++) {
  const info = await fetchProduct(urls[i]);
  results.push(info);
  console.log(
    `[${i + 1}] ${info.asin} | Amazon ₹${info.priceRupees} -> Store ₹${info.storePriceRupees} | imgs=${info.images.length} | ${info.title.slice(0, 68)}`
  );
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(results, null, 2), "utf8");
console.log(`Saved ${results.length} records to ${outFile}`);
