import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

const browserExe = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!browserExe) {
  throw new Error("Could not find Chrome or Edge executable for studio plate rendering.");
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapStudioHtml(svgContent, width, height) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${width}px; height: ${height}px; overflow: hidden; background: #F3EFE7; }
</style>
</head>
<body>${svgContent}</body>
</html>`;
}

function baseStudioBackdrop(w, h, pedestalY, subtitle, showTag = true) {
  return `
    <defs>
      <radialGradient id="spot" cx="50%" cy="38%" r="68%">
        <stop offset="0%" stop-color="#FCFBF8" />
        <stop offset="65%" stop-color="#F2ECE1" />
        <stop offset="100%" stop-color="#E5DDD0" />
      </radialGradient>
      <linearGradient id="plinth" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#EBE3D5" />
        <stop offset="100%" stop-color="#DDD3C2" />
      </linearGradient>
      <linearGradient id="brass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#D4BC8B" />
        <stop offset="45%" stop-color="#A88754" />
        <stop offset="100%" stop-color="#7D6036" />
      </linearGradient>
      <linearGradient id="steel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#E4E4E2" />
        <stop offset="50%" stop-color="#B6B7B5" />
        <stop offset="100%" stop-color="#7D7F7D" />
      </linearGradient>
      <linearGradient id="walnut" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#6A4832" />
        <stop offset="50%" stop-color="#523624" />
        <stop offset="100%" stop-color="#3A2416" />
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#1C1B19" flood-opacity="0.16" />
      </filter>
      <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="4" dy="12" stdDeviation="10" flood-color="#1C1B19" flood-opacity="0.12" />
      </filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#spot)" />
    <rect x="0" y="${pedestalY}" width="${w}" height="${h - pedestalY}" fill="url(#plinth)" />
    <line x1="0" y1="${pedestalY}" x2="${w}" y2="${pedestalY}" stroke="#D5CBB9" stroke-width="1.5" />
    ${
      showTag
        ? `<text x="${w / 2}" y="${h - 26}" text-anchor="middle" font-family="Georgia, serif" font-size="13" letter-spacing="3.5" fill="#787268" opacity="0.72">${escapeXml(
            subtitle
          )}</text>`
        : ""
    }
  `;
}

function drawWatch(w, h, opts) {
  const cx = w / 2;
  const cy = h * 0.48;
  const r = 165;
  const ticks = Array.from({ length: 12 })
    .map((_, i) => {
      const angle = (i * 30 * Math.PI) / 180;
      const x1 = cx + Math.sin(angle) * (r - 28);
      const y1 = cy - Math.cos(angle) * (r - 28);
      const x2 = cx + Math.sin(angle) * (r - 14);
      const y2 = cy - Math.cos(angle) * (r - 14);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(
        1
      )}" y2="${y2.toFixed(1)}" stroke="${opts.indexColor}" stroke-width="${
        i % 3 === 0 ? 4 : 2
      }" stroke-linecap="round" />`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${baseStudioBackdrop(w, h, h * 0.74, "SAMPLE STUDIO VISUAL · HOROLOGY")}
    <g filter="url(#shadow)">
      <!-- Leather Strap Top & Bottom -->
      <path d="M ${cx - 86} ${cy - 140} L ${cx - 72} ${cy - 330} Q ${cx} ${
    cy - 344
  } ${cx + 72} ${cy - 330} L ${cx + 86} ${cy - 140} Z" fill="${opts.strap}" />
      <path d="M ${cx - 86} ${cy + 140} L ${cx - 72} ${cy + 335} Q ${cx} ${
    cy + 350
  } ${cx + 72} ${cy + 335} L ${cx + 86} ${cy + 140} Z" fill="${opts.strap}" />
      <!-- Strap stitching -->
      <line x1="${cx - 64}" y1="${cy - 315}" x2="${cx - 74}" y2="${
    cy - 155
  }" stroke="#D8C7A8" stroke-width="1.5" stroke-dasharray="6,5" opacity="0.55" />
      <line x1="${cx + 64}" y1="${cy - 315}" x2="${cx + 74}" y2="${
    cy - 155
  }" stroke="#D8C7A8" stroke-width="1.5" stroke-dasharray="6,5" opacity="0.55" />
      <line x1="${cx - 74}" y1="${cy + 155}" x2="${cx - 64}" y2="${
    cy + 320
  }" stroke="#D8C7A8" stroke-width="1.5" stroke-dasharray="6,5" opacity="0.55" />
      <line x1="${cx + 74}" y1="${cy + 155}" x2="${cx + 64}" y2="${
    cy + 320
  }" stroke="#D8C7A8" stroke-width="1.5" stroke-dasharray="6,5" opacity="0.55" />
      <!-- Steel Lugs & Crown -->
      <rect x="${cx + r - 4}" y="${cy - 16}" width="22" height="32" rx="4" fill="url(#steel)" />
      ${
        opts.chrono
          ? `<rect x="${cx + r - 18}" y="${cy - 78}" width="16" height="18" rx="3" transform="rotate(-24 ${
              cx + r - 10
            } ${cy - 69})" fill="url(#steel)" />
             <rect x="${cx + r - 18}" y="${cy + 60}" width="16" height="18" rx="3" transform="rotate(24 ${
              cx + r - 10
            } ${cy + 69})" fill="url(#steel)" />`
          : ""
      }
      <!-- Case & Bezel -->
      <circle cx="${cx}" cy="${cy}" r="${r + 18}" fill="url(#steel)" />
      <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="#4A4A48" />
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${opts.dial}" />
      <circle cx="${cx}" cy="${cy}" r="${r - 8}" fill="none" stroke="${
    opts.indexColor
  }" stroke-width="0.8" opacity="0.35" />
      ${ticks}
      ${
        opts.chrono
          ? `<circle cx="${cx - 56}" cy="${cy}" r="38" fill="none" stroke="${opts.indexColor}" stroke-width="1.4" opacity="0.65" />
             <circle cx="${cx + 56}" cy="${cy}" r="38" fill="none" stroke="${opts.indexColor}" stroke-width="1.4" opacity="0.65" />
             <line x1="${cx - 56}" y1="${cy}" x2="${cx - 56}" y2="${cy - 26}" stroke="${opts.accentHand}" stroke-width="2" />
             <line x1="${cx + 56}" y1="${cy}" x2="${cx + 76}" y2="${cy + 14}" stroke="${opts.accentHand}" stroke-width="2" />`
          : `<circle cx="${cx}" cy="${cy + 66}" r="32" fill="none" stroke="${opts.indexColor}" stroke-width="1.2" opacity="0.55" />
             <line x1="${cx}" y1="${cy + 66}" x2="${cx + 16}" y2="${cy + 46}" stroke="${opts.accentHand}" stroke-width="2" />`
      }
      <!-- Hands -->
      <line x1="${cx}" y1="${cy + 12}" x2="${cx - 58}" y2="${cy - 54}" stroke="${
    opts.handColor
  }" stroke-width="6" stroke-linecap="round" />
      <line x1="${cx}" y1="${cy + 16}" x2="${cx + 88}" y2="${cy - 76}" stroke="${
    opts.handColor
  }" stroke-width="4" stroke-linecap="round" />
      ${
        opts.gmt
          ? `<line x1="${cx}" y1="${cy}" x2="${cx - 102}" y2="${cy + 58}" stroke="#C59B56" stroke-width="2.5" />`
          : ""
      }
      <circle cx="${cx}" cy="${cy}" r="8" fill="url(#brass)" />
      <!-- Subtle Crystal Reflection -->
      <path d="M ${cx - 130} ${cy - 65} A 155 155 0 0 1 ${cx + 95} ${
    cy - 125
  } Q ${cx - 20} ${cy - 45} ${cx - 130} ${cy - 65} Z" fill="#FFFFFF" opacity="0.09" />
    </g>
  </svg>`;
}

function drawGiftBox(w, h, opts) {
  const bx = w * 0.14;
  const by = h * 0.2;
  const bw = w * 0.72;
  const bh = h * 0.56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${baseStudioBackdrop(w, h, h * 0.78, "SAMPLE STUDIO VISUAL · CURATED GIFT BOX")}
    <g filter="url(#shadow)">
      <!-- Rigid Outer Box -->
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="4" fill="${opts.boxColor}" />
      <rect x="${bx + 18}" y="${by + 18}" width="${bw - 36}" height="${bh - 36}" fill="#F6F2EA" />
      <!-- Molded Compartments -->
      <rect x="${bx + 34}" y="${by + 34}" width="${bw * 0.44}" height="${bh - 68}" rx="3" fill="#EAE3D5" stroke="#D5CBB9" />
      <rect x="${bx + 46 + bw * 0.44}" y="${by + 34}" width="${bw * 0.44 - 30}" height="${
    (bh - 84) * 0.52
  }" rx="3" fill="#EAE3D5" stroke="#D5CBB9" />
      <rect x="${bx + 46 + bw * 0.44}" y="${by + 50 + (bh - 84) * 0.52}" width="${
    bw * 0.44 - 30
  }" height="${(bh - 84) * 0.48}" rx="3" fill="#EAE3D5" stroke="#D5CBB9" />

      <!-- Left Compartment: Leather Journal / Folio -->
      <rect x="${bx + 54}" y="${by + 58}" width="${bw * 0.44 - 40}" height="${
    bh - 116
  }" rx="6" fill="${opts.leather}" filter="url(#softShadow)" />
      <line x1="${bx + 76}" y1="${by + 58}" x2="${bx + 76}" y2="${
    by + bh - 58
  }" stroke="#1C1B19" stroke-opacity="0.25" stroke-width="2" />
      <!-- Brass Pen across -->
      <rect x="${bx + bw * 0.44 + 78}" y="${by + 68}" width="20" height="${
    (bh - 84) * 0.52 - 68
  }" rx="9" fill="url(#brass)" filter="url(#softShadow)" />
      <!-- Tumbler / Watch Pod / Valet -->
      <rect x="${bx + bw * 0.44 + 132}" y="${by + 68}" width="${
    bw * 0.44 - 140
  }" height="${(bh - 84) * 0.52 - 68}" rx="12" fill="${opts.secondary}" filter="url(#softShadow)" />
      <!-- Bottom right compartment item -->
      <rect x="${bx + bw * 0.44 + 68}" y="${
    by + 74 + (bh - 84) * 0.52
  }" width="${bw * 0.44 - 74}" height="${(bh - 84) * 0.48 - 46}" rx="6" fill="${
    opts.accentObj
  }" filter="url(#softShadow)" />
      <!-- Woven Ribbon corner -->
      <path d="M ${bx + bw - 95} ${by} L ${bx + bw} ${by + 95} L ${bx + bw} ${
    by + 125
  } L ${bx + bw - 125} ${by} Z" fill="#9A7B4F" opacity="0.88" />
    </g>
  </svg>`;
}

function drawBag(w, h, opts) {
  const cx = w / 2;
  const cy = h * 0.53;
  if (opts.shape === "backpack") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${baseStudioBackdrop(w, h, h * 0.77, "SAMPLE STUDIO VISUAL · CARRY COLLECTION")}
      <g filter="url(#shadow)">
        <path d="M ${cx - 60} ${cy - 235} C ${cx - 60} ${cy - 290} ${cx + 60} ${
      cy - 290
    } ${cx + 60} ${cy - 235}" fill="none" stroke="${opts.trim}" stroke-width="18" stroke-linecap="round" />
        <rect x="${cx - 175}" y="${cy - 230}" width="350" height="440" rx="56" fill="${
      opts.body
    }" />
        <path d="M ${cx - 175} ${cy - 90} Q ${cx} ${cy - 40} ${cx + 175} ${
      cy - 90
    } L ${cx + 175} ${cy - 175} Q ${cx + 175} ${cy - 230} ${cx + 118} ${
      cy - 230
    } L ${cx - 118} ${cy - 230} Q ${cx - 175} ${cy - 230} ${cx - 175} ${
      cy - 175
    } Z" fill="${opts.trim}" opacity="0.22" />
        <rect x="${cx - 135}" y="${cy + 10}" width="270" height="165" rx="20" fill="${
      opts.trim
    }" opacity="0.92" />
        <rect x="${cx - 150}" y="${cy + 165}" width="300" height="45" rx="14" fill="${
      opts.trim
    }" />
        <rect x="${cx - 95}" y="${cy + 25}" width="190" height="5" rx="2" fill="url(#brass)" />
      </g>
    </svg>`;
  }

  if (opts.shape === "tote") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${baseStudioBackdrop(w, h, h * 0.77, "SAMPLE STUDIO VISUAL · CARRY COLLECTION")}
      <g filter="url(#shadow)">
        <path d="M ${cx - 92} ${cy - 120} C ${cx - 92} ${cy - 310} ${cx + 92} ${
      cy - 310
    } ${cx + 92} ${cy - 120}" fill="none" stroke="${opts.body}" stroke-width="20" stroke-linecap="round" />
        <polygon points="${cx - 210},${cy - 125} ${cx + 210},${cy - 125} ${
      cx + 176
    },${cy + 210} ${cx - 176},${cy + 210}" fill="${opts.body}" />
        <line x1="${cx - 196}" y1="${cy - 92}" x2="${cx + 196}" y2="${
      cy - 92
    }" stroke="#FAF8F4" stroke-opacity="0.22" stroke-width="2" />
        <rect x="${cx - 24}" y="${cy - 102}" width="48" height="20" rx="3" fill="url(#brass)" />
        <rect x="${cx - 176}" y="${cy + 195}" width="352" height="18" rx="4" fill="${
      opts.trim
    }" />
      </g>
    </svg>`;
  }

  // Briefcase or Weekender Duffel
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${baseStudioBackdrop(w, h, h * 0.77, "SAMPLE STUDIO VISUAL · LEATHER CARRY")}
    <g filter="url(#shadow)">
      <path d="M ${cx - 84} ${cy - 140} C ${cx - 84} ${cy - 220} ${cx + 84} ${
    cy - 220
  } ${cx + 84} ${cy - 140}" fill="none" stroke="${opts.trim}" stroke-width="22" stroke-linecap="round" />
      <rect x="${cx - 260}" y="${cy - 145}" width="520" height="330" rx="${
    opts.shape === "duffel" ? 68 : 22
  }" fill="${opts.body}" />
      <rect x="${cx - 260}" y="${cy - 20}" width="520" height="8" fill="#1C1B19" opacity="0.22" />
      <rect x="${cx - 110}" y="${cy - 145}" width="28" height="330" fill="${opts.trim}" opacity="0.88" />
      <rect x="${cx + 82}" y="${cy - 145}" width="28" height="330" fill="${opts.trim}" opacity="0.88" />
      <rect x="${cx - 114}" y="${cy - 26}" width="36" height="24" rx="4" fill="url(#brass)" />
      <rect x="${cx + 78}" y="${cy - 26}" width="36" height="24" rx="4" fill="url(#brass)" />
    </g>
  </svg>`;
}

function drawWalletOrSmallLeather(w, h, opts) {
  const cx = w / 2;
  const cy = h * 0.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${baseStudioBackdrop(w, h, h * 0.76, "SAMPLE STUDIO VISUAL · SMALL LEATHER GOODS")}
    <g filter="url(#shadow)">
      <rect x="${cx - 220}" y="${cy - 150}" width="440" height="290" rx="18" fill="${
    opts.color
  }" />
      <rect x="${cx - 204}" y="${cy - 134}" width="408" height="258" rx="12" fill="none" stroke="#EAE3D5" stroke-opacity="0.32" stroke-width="2" stroke-dasharray="7,5" />
      ${
        opts.zip
          ? `<rect x="${cx - 224}" y="${cy - 154}" width="448" height="298" rx="20" fill="none" stroke="url(#brass)" stroke-width="6" stroke-dasharray="8,4" />
             <rect x="${cx + 218}" y="${cy - 25}" width="28" height="50" rx="6" fill="url(#brass)" />`
          : `<line x1="${cx}" y1="${cy - 140}" x2="${cx}" y2="${
              cy + 130
            }" stroke="#1C1B19" stroke-opacity="0.25" stroke-width="3" />
             <rect x="${cx + 35}" y="${cy - 85}" width="145" height="30" rx="4" fill="#1C1B19" opacity="0.18" />
             <rect x="${cx + 35}" y="${cy - 35}" width="145" height="30" rx="4" fill="#1C1B19" opacity="0.18" />
             <rect x="${cx + 35}" y="${cy + 15}" width="145" height="30" rx="4" fill="#1C1B19" opacity="0.18" />`
      }
      ${
        opts.secondaryRect
          ? `<rect x="${cx - 140}" y="${cy + 95}" width="280" height="125" rx="14" fill="${opts.secondaryColor}" filter="url(#softShadow)" />`
          : ""
      }
    </g>
  </svg>`;
}

function drawDeskAndStationery(w, h, opts) {
  const cx = w / 2;
  const cy = h * 0.5;
  if (opts.kind === "pen") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${baseStudioBackdrop(w, h, h * 0.76, "SAMPLE STUDIO VISUAL · FINE WRITING")}
      <g filter="url(#shadow)" transform="rotate(-34 ${cx} ${cy})">
        <rect x="${cx - 260}" y="${cy - 22}" width="390" height="44" rx="10" fill="url(#brass)" />
        <polygon points="${cx + 130},${cy - 22} ${cx + 230},${cy - 6} ${cx + 230},${
      cy + 6
    } ${cx + 130},${cy + 22}" fill="#7D6036" />
        <polygon points="${cx + 230},${cy - 5} ${cx + 258},${cy} ${cx + 230},${
      cy + 5
    }" fill="#1C1B19" />
        <rect x="${cx - 220}" y="${cy - 28}" width="130" height="8" rx="4" fill="url(#steel)" />
      </g>
    </svg>`;
  }
  if (opts.kind === "valet") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${baseStudioBackdrop(w, h, h * 0.76, "SAMPLE STUDIO VISUAL · DESK ARCHITECTURE")}
      <g filter="url(#shadow)">
        <rect x="${cx - 260}" y="${cy - 140}" width="520" height="270" rx="22" fill="url(#walnut)" />
        <rect x="${cx - 232}" y="${cy - 112}" width="300" height="214" rx="14" fill="#3B3A37" />
        <rect x="${cx + 90}" y="${cy - 112}" width="142" height="214" rx="14" fill="url(#brass)" />
        <rect x="${cx - 190}" y="${cy - 16}" width="210" height="22" rx="11" fill="url(#brass)" opacity="0.9" />
      </g>
    </svg>`;
  }
  if (opts.kind === "watchroll") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${baseStudioBackdrop(w, h, h * 0.76, "SAMPLE STUDIO VISUAL · COLLECTOR STORAGE")}
      <g filter="url(#shadow)">
        <rect x="${cx - 260}" y="${cy - 110}" width="520" height="220" rx="44" fill="#3A281E" />
        <ellipse cx="${cx - 145}" cy="${cy}" rx="56" ry="72" fill="#E6DEC8" />
        <ellipse cx="${cx}" cy="${cy}" rx="56" ry="72" fill="#E6DEC8" />
        <ellipse cx="${cx + 145}" cy="${cy}" rx="56" ry="72" fill="#E6DEC8" />
        <circle cx="${cx}" cy="${cy}" r="38" fill="url(#steel)" />
        <circle cx="${cx}" cy="${cy}" r="30" fill="#243B31" />
        <rect x="${cx - 180}" y="${cy + 70}" width="36" height="26" rx="5" fill="url(#brass)" />
        <rect x="${cx + 144}" y="${cy + 70}" width="36" height="26" rx="5" fill="url(#brass)" />
      </g>
    </svg>`;
  }
  if (opts.kind === "cufflinks") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${baseStudioBackdrop(w, h, h * 0.76, "SAMPLE STUDIO VISUAL · SARTORIAL HARDWARE")}
      <g filter="url(#shadow)">
        <rect x="${cx - 210}" y="${cy - 150}" width="420" height="290" rx="16" fill="url(#walnut)" />
        <rect x="${cx - 184}" y="${cy - 124}" width="368" height="238" rx="10" fill="#2D2B29" />
        <rect x="${cx - 135}" y="${cy - 70}" width="84" height="84" rx="10" fill="url(#steel)" />
        <rect x="${cx + 51}" y="${cy - 70}" width="84" height="84" rx="10" fill="url(#steel)" />
        <rect x="${cx - 120}" y="${cy + 55}" width="240" height="18" rx="9" fill="url(#steel)" />
      </g>
    </svg>`;
  }
  if (opts.kind === "silk") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${baseStudioBackdrop(w, h, h * 0.77, "SAMPLE STUDIO VISUAL · TEXTILE EDITION")}
      <g filter="url(#shadow)">
        <rect x="${cx - 200}" y="${cy - 200}" width="400" height="400" fill="#2C4235" />
        <rect x="${cx - 172}" y="${cy - 172}" width="344" height="344" fill="none" stroke="#E8DFCE" stroke-width="10" />
        <rect x="${cx - 130}" y="${cy - 130}" width="260" height="260" fill="none" stroke="#9A7B4F" stroke-width="3" />
        <polygon points="${cx},${cy - 90} ${cx + 90},${cy} ${cx},${cy + 90} ${
      cx - 90
    },${cy}" fill="#3E5649" stroke="#E8DFCE" stroke-width="3" />
      </g>
    </svg>`;
  }
  if (opts.kind === "brassblock") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${baseStudioBackdrop(w, h, h * 0.76, "SAMPLE STUDIO VISUAL · DESK HARDWARE")}
      <g filter="url(#shadow)">
        <rect x="${cx - 130}" y="${cy - 90}" width="260" height="220" rx="10" fill="url(#brass)" />
        <rect x="${cx - 130}" y="${cy - 90}" width="260" height="62" rx="10" fill="#D4BC8B" />
        <ellipse cx="${cx}" cy="${cy - 58}" rx="22" ry="11" fill="#4A3A20" />
        <rect x="${cx - 12}" y="${cy - 265}" width="24" height="215" rx="8" transform="rotate(14 ${cx} ${
      cy - 58
    })" fill="#243B31" />
      </g>
    </svg>`;
  }

  // Journal / Padfolio / Desk Mat / Note Dock / Mouse Pad
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${baseStudioBackdrop(w, h, h * 0.77, "SAMPLE STUDIO VISUAL · DESK & STATIONERY")}
    <g filter="url(#shadow)">
      <rect x="${cx - opts.rw / 2}" y="${cy - opts.rh / 2}" width="${opts.rw}" height="${
    opts.rh
  }" rx="${opts.rx}" fill="${opts.color}" />
      ${
        opts.trimColor
          ? `<rect x="${cx - opts.rw / 2}" y="${cy - opts.rh / 2}" width="${
              opts.rw * 0.22
            }" height="${opts.rh}" rx="${opts.rx}" fill="${opts.trimColor}" />`
          : ""
      }
      <rect x="${cx - opts.rw / 2 + 28}" y="${cy - opts.rh / 2 + 28}" width="${
    opts.rw - 56
  }" height="${opts.rh - 56}" rx="6" fill="none" stroke="#EAE3D5" stroke-opacity="0.35" stroke-width="2" />
      <rect x="${cx + opts.rw / 2 - 42}" y="${cy - 130}" width="18" height="260" rx="9" fill="url(#brass)" />
    </g>
  </svg>`;
}

function drawHeroBanner(w, h) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${baseStudioBackdrop(w, h, h * 0.85, "THE GIFTING EDIT · SAMPLE CURATION PLATE", true)}
    <g filter="url(#shadow)">
      <!-- Open Rigid Olive Gift Box -->
      <rect x="160" y="130" width="840" height="620" rx="6" fill="#243B31" />
      <rect x="184" y="154" width="792" height="572" fill="#F5F0E6" />
      <!-- Walnut Tray -->
      <rect x="220" y="190" width="380" height="240" rx="16" fill="url(#walnut)" filter="url(#softShadow)" />
      <rect x="242" y="212" width="210" height="196" rx="10" fill="#3B3A37" />
      <rect x="466" y="212" width="112" height="196" rx="10" fill="url(#brass)" />
      <!-- Brass Pen inside tray -->
      <rect x="265" y="298" width="164" height="18" rx="9" fill="url(#brass)" />
      <!-- Espresso Journal -->
      <rect x="220" y="460" width="380" height="230" rx="8" fill="#3C2A21" filter="url(#softShadow)" />
      <line x1="255" y1="460" x2="255" y2="690" stroke="#1C1B19" stroke-opacity="0.4" stroke-width="3" />
      <!-- Watch in right bay -->
      <rect x="635" y="190" width="305" height="500" rx="8" fill="#EAE3D5" stroke="#D5CBB9" />
      <rect x="752" y="245" width="72" height="390" rx="8" fill="#442E22" />
      <circle cx="788" cy="440" r="96" fill="url(#steel)" />
      <circle cx="788" cy="440" r="84" fill="#243B31" />
      <line x1="788" y1="440" x2="754" y2="404" stroke="#F5EFE6" stroke-width="5" stroke-linecap="round" />
      <line x1="788" y1="440" x2="836" y2="394" stroke="#F5EFE6" stroke-width="3.5" stroke-linecap="round" />
      <!-- Floating Cognac Bifold outside box -->
      <rect x="1080" y="420" width="360" height="240" rx="16" fill="#8C583A" filter="url(#shadow)" />
      <rect x="1098" y="438" width="324" height="204" rx="10" fill="none" stroke="#EAE3D5" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="6,5" />
      <!-- Linen Gift Card Envelope + Brass Wax Seal + Turned Pen -->
      <rect x="1080" y="155" width="320" height="210" rx="6" fill="#FAF6EE" stroke="#D5CBB9" stroke-width="2" filter="url(#softShadow)" />
      <polyline points="1080,155 1240,268 1400,155" fill="none" stroke="#D5CBB9" stroke-width="2" />
      <circle cx="1240" cy="268" r="24" fill="url(#brass)" />
      <rect x="1088" y="380" width="240" height="16" rx="8" fill="url(#brass)" filter="url(#softShadow)" />
    </g>
  </svg>`;
}

const SPECS = [
  // Brand (3)
  { path: "public/images/brand/hero-editorial.png", w: 1600, h: 1000, render: drawHeroBanner },
  {
    path: "public/images/brand/corporate-gifting.png",
    w: 1200,
    h: 900,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#243B31",
        leather: "#2F4337",
        secondary: "#3A3A38",
        accentObj: "#9A7B4F",
      }),
  },
  {
    path: "public/images/brand/story-atelier.png",
    w: 1200,
    h: 900,
    render: (w, h) =>
      drawDeskAndStationery(w, h, {
        kind: "valet",
      }),
  },
  // Collections (6)
  {
    path: "public/images/collections/executive-gifting.png",
    w: 1200,
    h: 900,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#243B31",
        leather: "#3C2A21",
        secondary: "#523624",
        accentObj: "#2B2927",
      }),
  },
  {
    path: "public/images/collections/gifts-for-him.png",
    w: 1200,
    h: 900,
    render: (w, h) =>
      drawWatch(w, h, {
        dial: "#31463A",
        strap: "#3C2A21",
        indexColor: "#EAE3D5",
        handColor: "#FAF8F4",
        accentHand: "#C59B56",
        chrono: true,
      }),
  },
  {
    path: "public/images/collections/gifts-for-her.png",
    w: 1200,
    h: 900,
    render: (w, h) =>
      drawWatch(w, h, {
        dial: "#E8D7BA",
        strap: "#2B2927",
        indexColor: "#2B2927",
        handColor: "#1C1B19",
        accentHand: "#9A7B4F",
        chrono: false,
      }),
  },
  {
    path: "public/images/collections/corporate-gifting.png",
    w: 1200,
    h: 900,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#2B2927",
        leather: "#243B31",
        secondary: "#4A4A48",
        accentObj: "#8C583A",
      }),
  },
  {
    path: "public/images/collections/premium-accessories.png",
    w: 1200,
    h: 900,
    render: (w, h) => drawDeskAndStationery(w, h, { kind: "valet" }),
  },
  {
    path: "public/images/collections/travel-essentials.png",
    w: 1200,
    h: 900,
    render: (w, h) =>
      drawBag(w, h, {
        shape: "duffel",
        body: "#7A482D",
        trim: "#4E2D1B",
      }),
  },
  // Products (28)
  {
    path: "public/images/products/the-founders-desk-ensemble.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#243B31",
        leather: "#3C2A21",
        secondary: "#523624",
        accentObj: "#2B2927",
      }),
  },
  {
    path: "public/images/products/the-boardroom-welcome-kit.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#3E5649",
        leather: "#2B2927",
        secondary: "#4D4B47",
        accentObj: "#7D6036",
      }),
  },
  {
    path: "public/images/products/the-meridian-travel-gift-box.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#2B2927",
        leather: "#8C583A",
        secondary: "#3A281E",
        accentObj: "#9A7B4F",
      }),
  },
  {
    path: "public/images/products/the-minimalist-monograph-set.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#C9BFB0",
        leather: "#243B31",
        secondary: "#3A3937",
        accentObj: "#9A7B4F",
      }),
  },
  {
    path: "public/images/products/chronograph-heritage-40mm.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawWatch(w, h, {
        dial: "#31463A",
        strap: "#3C2A21",
        indexColor: "#EAE3D5",
        handColor: "#FAF8F4",
        accentHand: "#C59B56",
        chrono: true,
      }),
  },
  {
    path: "public/images/products/sovereign-dress-automatic-38mm.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawWatch(w, h, {
        dial: "#D8C29D",
        strap: "#1E1D1B",
        indexColor: "#2B2927",
        handColor: "#1C1B19",
        accentHand: "#9A7B4F",
        chrono: false,
      }),
  },
  {
    path: "public/images/products/field-atelier-gmt-39mm.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawWatch(w, h, {
        dial: "#203329",
        strap: "#7A482D",
        indexColor: "#EFE8DA",
        handColor: "#FAF8F4",
        accentHand: "#C59B56",
        chrono: false,
        gmt: true,
      }),
  },
  {
    path: "public/images/products/brigadier-16-leather-briefcase.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawBag(w, h, { shape: "briefcase", body: "#8F5738", trim: "#683C24" }),
  },
  {
    path: "public/images/products/commuter-structured-laptop-backpack.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawBag(w, h, { shape: "backpack", body: "#2F4337", trim: "#6B4229" }),
  },
  {
    path: "public/images/products/weekender-cabin-duffel-38l.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawBag(w, h, { shape: "duffel", body: "#7A482D", trim: "#4E2D1B" }),
  },
  {
    path: "public/images/products/atelier-structured-work-tote.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawBag(w, h, { shape: "tote", body: "#3C2A21", trim: "#241812" }),
  },
  {
    path: "public/images/products/atelier-rfid-slim-bifold.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawWalletOrSmallLeather(w, h, { color: "#7A472B", zip: false }),
  },
  {
    path: "public/images/products/zip-around-executive-card-wallet.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawWalletOrSmallLeather(w, h, { color: "#965B3B", zip: true }),
  },
  {
    path: "public/images/products/brushed-brass-walnut-valet-tray.png",
    w: 1000,
    h: 1250,
    render: (w, h) => drawDeskAndStationery(w, h, { kind: "valet" }),
  },
  {
    path: "public/images/products/structured-leather-padfolio-a4.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawDeskAndStationery(w, h, {
        kind: "padfolio",
        color: "#955E3D",
        rw: 420,
        rh: 540,
        rx: 14,
      }),
  },
  {
    path: "public/images/products/architectural-brass-pen-stand-block.png",
    w: 1000,
    h: 1250,
    render: (w, h) => drawDeskAndStationery(w, h, { kind: "brassblock" }),
  },
  {
    path: "public/images/products/merino-felt-leather-desk-mat.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawDeskAndStationery(w, h, {
        kind: "mat",
        color: "#434340",
        trimColor: "#6D462E",
        rw: 640,
        rh: 320,
        rx: 10,
      }),
  },
  {
    path: "public/images/products/machined-brass-rollerball-pen.png",
    w: 1000,
    h: 1250,
    render: (w, h) => drawDeskAndStationery(w, h, { kind: "pen" }),
  },
  {
    path: "public/images/products/archival-ivory-leather-journal-set.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawDeskAndStationery(w, h, {
        kind: "journal",
        color: "#2B4034",
        rw: 380,
        rh: 500,
        rx: 16,
      }),
  },
  {
    path: "public/images/products/full-grain-tech-cable-dopp-kit.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawWalletOrSmallLeather(w, h, { color: "#965E3E", zip: true }),
  },
  {
    path: "public/images/products/monogram-passport-luggage-tag-duo.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawWalletOrSmallLeather(w, h, {
        color: "#8D5538",
        zip: false,
        secondaryRect: true,
        secondaryColor: "#2F4337",
      }),
  },
  {
    path: "public/images/products/cedar-brass-travel-watch-roll.png",
    w: 1000,
    h: 1250,
    render: (w, h) => drawDeskAndStationery(w, h, { kind: "watchroll" }),
  },
  {
    path: "public/images/products/satin-brushed-cufflink-collar-stay-box.png",
    w: 1000,
    h: 1250,
    render: (w, h) => drawDeskAndStationery(w, h, { kind: "cufflinks" }),
  },
  {
    path: "public/images/products/executive-onboarding-suite-corporate.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#243B31",
        leather: "#2B2927",
        secondary: "#3A3A38",
        accentObj: "#9A7B4F",
      }),
  },
  {
    path: "public/images/products/milestone-leadership-appreciation-hamper.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawGiftBox(w, h, {
        boxColor: "#1E2F27",
        leather: "#523624",
        secondary: "#8C583A",
        accentObj: "#2B2927",
      }),
  },
  {
    path: "public/images/products/walnut-brass-note-dock.png",
    w: 1000,
    h: 1250,
    render: (w, h) => drawDeskAndStationery(w, h, { kind: "valet" }),
  },
  {
    path: "public/images/products/woven-mulberry-silk-pocket-square.png",
    w: 1000,
    h: 1250,
    render: (w, h) => drawDeskAndStationery(w, h, { kind: "silk" }),
  },
  {
    path: "public/images/products/full-grain-leather-mouse-pad.png",
    w: 1000,
    h: 1250,
    render: (w, h) =>
      drawDeskAndStationery(w, h, {
        kind: "mousepad",
        color: "#935A3C",
        rw: 480,
        rh: 380,
        rx: 20,
      }),
  },
];

async function renderAll() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tge-chrome-"));
  const port = 9333;
  const chrome = spawn(
    browserExe,
    [
      "--headless=new",
      "--disable-gpu",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${tmpDir}`,
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  // Wait for CDP endpoint
  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await res.json();
      const pageTarget = targets.find((t) => t.type === "page") ?? targets[0];
      if (pageTarget?.webSocketDebuggerUrl) {
        wsUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  if (!wsUrl) {
    chrome.kill();
    throw new Error("Chrome headless CDP did not become ready.");
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve);
    ws.addEventListener("error", reject);
  });

  let seq = 1;
  function sendCdp(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = seq++;
      const onMsg = (ev) => {
        const data = JSON.parse(String(ev.data));
        if (data.id === id) {
          ws.removeEventListener("message", onMsg);
          if (data.error) reject(new Error(data.error.message));
          else resolve(data.result);
        }
      };
      ws.addEventListener("message", onMsg);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  try {
    await sendCdp("Page.enable");
    await sendCdp("Emulation.setDefaultBackgroundColorOverride", {
      color: { r: 243, g: 239, b: 231, a: 1 },
    });

    for (const spec of SPECS) {
      const absOut = path.resolve(process.cwd(), spec.path);
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      const html = wrapStudioHtml(spec.render(spec.w, spec.h), spec.w, spec.h);

      await sendCdp("Emulation.setDeviceMetricsOverride", {
        width: spec.w,
        height: spec.h,
        deviceScaleFactor: 1,
        mobile: false,
      });

      const { frameTree } = await sendCdp("Page.getFrameTree");
      await sendCdp("Page.setDocumentContent", {
        frameId: frameTree.frame.id,
        html,
      });

      const shot = await sendCdp("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
      });

      fs.writeFileSync(absOut, Buffer.from(shot.data, "base64"));
    }

    console.log(`Rendered ${SPECS.length} studio PNG plates successfully.`);
  } finally {
    ws.close();
    chrome.kill();
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup
    }
  }
}

renderAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
