import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const OUT = 'C:/Users/Syedk/omni/GlobalTaxConsultation/public/og-cover.jpg';
const W = 1200, H = 630, CX = 880, CY = 315;

// Globe wireframe points (lat/lon -> xy), matching the SVG cover composition
const pt = (lat, lon, r) => {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return [CX - r * Math.sin(phi) * Math.cos(th), CY - r * Math.cos(phi)];
};
let grat = '';
for (let lat = -60; lat <= 60; lat += 20) {
  let d = '';
  for (let lon = -180; lon <= 180; lon += 6) { const [x, y] = pt(lat, lon, 168); d += `${lon === -180 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)} `; }
  grat += `<path d="${d}" fill="none" stroke="#7FA6C9" stroke-width="1" opacity="0.30"/>`;
}
for (let lon = -180; lon < 180; lon += 30) {
  let d = '';
  for (let lat = -85; lat <= 85; lat += 6) { const [x, y] = pt(lat, lon, 168); d += `${lat === -85 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)} `; }
  grat += `<path d="${d}" fill="none" stroke="#7FA6C9" stroke-width="1" opacity="0.30"/>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<radialGradient id="bg" cx="72%" cy="38%" r="90%">
<stop offset="0%" stop-color="#10243E"/><stop offset="55%" stop-color="#0A1A2E"/><stop offset="100%" stop-color="#07111F"/>
</radialGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%">
<stop offset="0%" stop-color="#C9A66B" stop-opacity="0.28"/><stop offset="70%" stop-color="#C9A66B" stop-opacity="0.06"/><stop offset="100%" stop-color="#C9A66B" stop-opacity="0"/>
</radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
<stop offset="0%" stop-color="#C9A66B"/><stop offset="100%" stop-color="#E3C98D"/>
</linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<circle cx="${CX}" cy="${CY}" r="300" fill="url(#glow)"/>
<ellipse cx="${CX}" cy="${CY}" rx="252" ry="106" fill="none" stroke="#C9A66B" stroke-width="2" opacity="0.55" transform="rotate(-14 ${CX} ${CY})"/>
<ellipse cx="${CX}" cy="${CY}" rx="207" ry="79" fill="none" stroke="#8FB4D6" stroke-width="1.2" opacity="0.32" transform="rotate(10 ${CX} ${CY})"/>
<circle cx="${CX}" cy="${CY}" r="168" fill="#0B1C31" stroke="#2C4A6B" stroke-width="1.5"/>
${grat}
<g fill="none" stroke="#C9A66B" stroke-width="2.4" stroke-linecap="round" opacity="0.95">
<path d="M 835 245 Q 790 160 715 185"/><path d="M 855 265 Q 935 185 1015 230"/><path d="M 845 355 Q 770 330 740 395"/>
</g>
<g fill="#C9A66B"><circle cx="835" cy="245" r="5"/><circle cx="715" cy="185" r="4"/><circle cx="855" cy="265" r="5"/><circle cx="1015" cy="230" r="4"/><circle cx="845" cy="355" r="5"/><circle cx="740" cy="395" r="4"/></g>
<rect x="74" y="196" width="44" height="4" rx="2" fill="url(#gold)"/>
<text x="72" y="254" font-family="Arial, Helvetica, sans-serif" font-size="52" font-weight="bold" fill="#F7F5EF">Global Tax Consultant</text>
<text x="74" y="302" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="bold" fill="#C9A66B" letter-spacing="3">BUILD &#8226; COMPLY &#8226; GROW</text>
<text x="74" y="348" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="bold" fill="#E6EEF7">Tax Consultant in Hyderabad &amp; Telangana</text>
<text x="74" y="384" font-family="Arial, Helvetica, sans-serif" font-size="19" fill="#A9B8C9">ITR &#8226; GST &#8226; Registrations &#8226; Licences &#8226; Trademark &#8226; IEC &#8226; DSC</text>
<text x="74" y="560" font-family="Arial, Helvetica, sans-serif" font-size="15" letter-spacing="2" fill="#7FA6C9">GLOBALTAXCONSULTANT.IN</text>
</svg>`;

const info = await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toBuffer({ resolveWithObject: true });
writeFileSync(OUT, info.data);
console.log(`og-cover.jpg ${info.info.width}x${info.info.height} ${(info.data.length / 1024).toFixed(1)} KB`);
