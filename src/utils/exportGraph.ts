import { ConnectedComponent, DuckShape, GiftEdge, Participant } from '../types';
import { getDuckColor } from './graph';
import { NodePosition } from './layout';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderDuckSvgGroup(shape: DuckShape, colorId: string): string {
  const { fill, stroke, beak } = getDuckColor(colorId);
  if (shape === 0) {
    return `
      <g stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 65 C16 56, 19 46, 27 51 C33 55, 37 53, 41 48 C37 39, 40 27, 52 25 C64 23, 73 32, 71 43 C70 47, 68 50, 69 53 C77 56, 82 64, 79 74 C76 83, 62 86, 46 86 C31 86, 22 77, 22 65 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>
        <path d="M39 29 C39 16, 65 15, 69 28 Z" fill="#89B4E8" stroke="#C7DDF6" stroke-width="2.2"/>
        <circle cx="53" cy="15.5" r="2.2" fill="#C7DDF6"/>
        <path d="M38 28 C48 25, 72 25, 83 29 C79 33, 68 32, 56 30 C46 30, 40 30, 38 28 Z" fill="#6E9ED8" stroke="#C7DDF6" stroke-width="2.2"/>
        <path d="M41 61 C51 57, 63 61, 61 70 C59 76, 44 77, 38 71 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <path d="M70 38 C79 37, 87 39, 85 44 C83 47, 74 47, 69 44 Z" fill="${beak}" stroke="${stroke}" stroke-width="2.3"/>
        <circle cx="60" cy="36" r="3.2" fill="#2B303A"/>
      </g>`;
  }
  if (shape === 1) {
    return `
      <g stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 67 C14 58, 17 48, 25 53 C31 57, 36 54, 40 49 C37 40, 40 28, 52 26 C64 24, 73 33, 71 45 C70 49, 67 51, 68 54 C76 57, 81 66, 78 75 C75 83, 61 86, 46 86 C31 86, 22 79, 21 67 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>
        <path d="M39 30 C41 16, 62 14, 67 28 Z" fill="#E58B8B" stroke="#F6D5D5" stroke-width="2.2"/>
        <path d="M36 30 C44 26, 61 26, 69 29 C70 33, 66 35, 53 34 C41 34, 36 33, 36 30 Z" fill="#F3F0E8" stroke="#DED9CE" stroke-width="2.1"/>
        <circle cx="52" cy="14" r="5" fill="#F3F0E8" stroke="#DED9CE" stroke-width="2"/>
        <path d="M41 61 C51 58, 63 62, 60 71 C58 77, 43 76, 38 70 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <path d="M69 39 C78 37, 87 40, 85 44 C83 47, 74 47, 68 45 Z" fill="${beak}" stroke="${stroke}" stroke-width="2.3"/>
        <circle cx="60" cy="37" r="3.2" fill="#2B303A"/>
      </g>`;
  }
  if (shape === 2) {
    return `
      <g stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 64 C13 55, 19 46, 28 51 C35 55, 40 52, 43 46 C39 38, 41 26, 53 24 C65 22, 74 31, 72 42 C71 47, 68 49, 70 52 C79 55, 84 64, 80 74 C76 83, 60 86, 45 86 C29 86, 20 76, 19 64 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>
        <path d="M40 28 C41 15, 65 15, 69 27 Z" fill="#E5A2BE" stroke="#F5D7E4" stroke-width="2.2"/>
        <circle cx="54" cy="15.5" r="2.2" fill="#F5D7E4"/>
        <path d="M27 29 C32 25, 45 25, 69 27 C67 30, 44 30, 31 32 C28 32, 26 30, 27 29 Z" fill="#D484A6" stroke="#F5D7E4" stroke-width="2.1"/>
        <path d="M42 33 L73 32 L71 40 C68 42, 61 42, 58 37 L55 37 C53 42, 46 42, 43 39 Z" fill="#363B47" stroke="#E5E7EB" stroke-width="2.1"/>
        <path d="M38 61 C48 56, 62 57, 63 66 C64 73, 47 76, 37 70 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <path d="M71 41 C80 40, 88 42, 86 47 C84 50, 74 50, 69 47 Z" fill="${beak}" stroke="${stroke}" stroke-width="2.3"/>
      </g>`;
  }
  return `
    <g stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 65 C16 56, 19 46, 27 51 C33 55, 37 53, 41 48 C37 39, 40 27, 52 25 C64 23, 73 32, 71 43 C70 47, 68 50, 69 53 C77 56, 82 64, 79 74 C76 83, 62 86, 46 86 C31 86, 22 77, 22 65 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>
      <path d="M35 52 C45 55, 59 54, 69 53 C76 57, 81 64, 79 73 C76 81, 63 85, 47 85 C34 85, 25 79, 23 68 C25 60, 29 55, 35 52 Z" fill="#81B896" stroke="#C9E6D3" stroke-width="2.2"/>
      <path d="M37 51 C46 55, 59 55, 68 51 C69 55, 64 58, 52 58 C41 58, 36 55, 37 51 Z" fill="#E39090" stroke="#F5D3D3" stroke-width="1.8"/>
      <path d="M29 66 L36 62 L43 67 L51 62 L59 67 L67 62 L74 66" stroke="#F6E89C" stroke-width="2" fill="none"/>
      <path d="M41 61 C50 58, 60 62, 58 70 C56 76, 43 76, 38 70 Z" fill="#6DA382" stroke="#C9E6D3" stroke-width="2.1"/>
      <path d="M70 37 C79 36, 87 38, 85 43 C83 46, 74 46, 69 43 Z" fill="${beak}" stroke="${stroke}" stroke-width="2.3"/>
      <circle cx="60" cy="34" r="3.2" fill="#2B303A"/>
    </g>`;
}

export function buildExportSvgString(params: {
  title: string;
  participants: Participant[];
  edges: GiftEdge[];
  components: ConnectedComponent[];
  positions: Map<string, NodePosition>;
}): string {
  const { title, participants, edges, components, positions } = params;
  const participantMap = new Map(participants.map((p) => [p.id, p]));
  const rootSet = new Set(
    components.map((c) => c.rootId).filter((id): id is string => Boolean(id))
  );

  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const pos of positions.values()) {
    minX = Math.min(minX, pos.x - 110);
    maxX = Math.max(maxX, pos.x + 110);
    minY = Math.min(minY, pos.y - 120);
    maxY = Math.max(maxY, pos.y + 120);
  }
  if (!Number.isFinite(minX)) {
    minX = -400;
    maxX = 400;
    minY = -260;
    maxY = 260;
  }

  const headerPad = 95;
  const footerPad = 55;
  const width = Math.max(960, Math.ceil(maxX - minX + 120));
  const height = Math.max(620, Math.ceil(maxY - minY + headerPad + footerPad));
  const offsetX = width / 2 - (minX + maxX) / 2;
  const offsetY = headerPad + (height - headerPad - footerPad) / 2 - (minY + maxY) / 2;

  const bg1 = '#1c3129';
  const bg2 = '#111e19';

  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
  parts.push(`
    <defs>
      <radialGradient id="chalkBg" cx="50%" cy="45%" r="70%">
        <stop offset="0%" stop-color="${bg1}" />
        <stop offset="100%" stop-color="${bg2}" />
      </radialGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#chalkBg)" />
  `);

  // Subtle watermark snowflakes & holiday motifs in corners
  parts.push(`
    <g stroke="#ffffff" stroke-opacity="0.09" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g transform="translate(55, 50) scale(0.75)">
        <path d="M40 5 L20 35 L32 35 L14 65 L30 65 L8 95 L72 95 L50 65 L66 65 L48 35 L60 35 Z"/>
        <rect x="34" y="95" width="12" height="16"/>
      </g>
      <g transform="translate(${width - 130}, 45) scale(0.7)">
        <path d="M30 110 L90 110 M60 110 L60 20 M60 85 C35 85, 20 68, 20 35 M60 85 C85 85, 100 68, 100 35 M60 70 C44 70, 35 58, 35 35 M60 70 C76 70, 85 58, 85 35"/>
      </g>
      <g transform="translate(55, ${height - 105}) scale(0.7)">
        <rect x="10" y="30" width="60" height="50" rx="4"/>
        <line x1="40" y1="30" x2="40" y2="80"/>
        <line x1="10" y1="55" x2="70" y2="55"/>
      </g>
      <g transform="translate(${width - 120}, ${height - 105}) scale(0.8)">
        <line x1="-20" y1="0" x2="20" y2="0"/><line x1="0" y1="-20" x2="0" y2="20"/>
        <line x1="-14" y1="-14" x2="14" y2="14"/><line x1="-14" y1="14" x2="14" y2="-14"/>
      </g>
    </g>
  `);

  // Title
  parts.push(`
    <text x="${width / 2}" y="52" text-anchor="middle" fill="#fef08a" font-size="34" font-weight="bold" font-family="'Ribeye Marrow', sans-serif">
      ${escapeXml(title)}
    </text>
  `);

  // Graph Layer
  parts.push(`<g transform="translate(${offsetX.toFixed(1)}, ${offsetY.toFixed(1)})">`);

  // Loop Halos
  for (const comp of components) {
    if (!comp.isClosedLoop || comp.nodeIds.length < 2) continue;
    let cMinX = Infinity,
      cMaxX = -Infinity,
      cMinY = Infinity,
      cMaxY = -Infinity;
    for (const id of comp.nodeIds) {
      const pos = positions.get(id);
      if (!pos) continue;
      cMinX = Math.min(cMinX, pos.x);
      cMaxX = Math.max(cMaxX, pos.x);
      cMinY = Math.min(cMinY, pos.y);
      cMaxY = Math.max(cMaxY, pos.y);
    }
    if (!Number.isFinite(cMinX)) continue;
    const cx = (cMinX + cMaxX) / 2;
    const cy = (cMinY + cMaxY) / 2;
    parts.push(`
      <ellipse cx="${cx}" cy="${cy}" rx="${(cMaxX - cMinX) / 2 + 82}" ry="${(cMaxY - cMinY) / 2 + 85}"
        fill="none" stroke="rgba(74, 222, 128, 0.35)" stroke-width="2.2" stroke-dasharray="10 8" />
      <text x="${cx}" y="${cMinY - 90}" text-anchor="middle" fill="#bbf7d0" font-size="14" font-weight="bold" font-family="sans-serif">
        Loop of ${comp.nodeIds.length} ✓
      </text>
    `);
  }

  // Edges
  const NODE_R = 46;
  for (const edge of edges) {
    const fromPos = positions.get(edge.fromId);
    const toPos = positions.get(edge.toId);
    if (!fromPos || !toPos) continue;
    const fromP = participantMap.get(edge.fromId);
    const strokeColor = fromP ? getDuckColor(fromP.duckColorId).fill : '#f8faf5';

    const dx = toPos.x - fromPos.x;
    const dy = toPos.y - fromPos.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const px = -uy;
    const py = ux;
    const hasReverse = edges.some((e) => e.fromId === edge.toId && e.toId === edge.fromId);
    const curveOffset = hasReverse ? Math.min(46, dist * 0.22) : Math.min(26, dist * 0.12);

    const getClearance = (dirX: number, dirY: number, extra: number) => {
      const rx = NODE_R + 8 + extra;
      const ry = (dirY > 0 ? 68 : 54) + extra;
      return 1 / Math.hypot(dirX / rx, dirY / ry);
    };
    const startClear = getClearance(ux, uy, 2);
    const endClear = getClearance(-ux, -uy, 6);

    const startX = fromPos.x + ux * startClear;
    const startY = fromPos.y + uy * startClear;
    const endX = toPos.x - ux * endClear;
    const endY = toPos.y - uy * endClear;
    const midX = (fromPos.x + toPos.x) / 2 + px * curveOffset;
    const midY = (fromPos.y + toPos.y) / 2 + py * curveOffset;
    const angle = Math.atan2(endY - midY, endX - midX);
    const lx = 0.25 * startX + 0.5 * midX + 0.25 * endX;
    const ly = 0.25 * startY + 0.5 * midY + 0.25 * endY;

    const headLen = 14;
    const spread = 0.48;
    const x1 = endX - headLen * Math.cos(angle - spread);
    const y1 = endY - headLen * Math.sin(angle - spread);
    const x2 = endX - headLen * Math.cos(angle + spread);
    const y2 = endY - headLen * Math.sin(angle + spread);

    parts.push(`
      <path d="M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}"
        fill="none" stroke="${strokeColor}" stroke-width="2.6" stroke-linecap="round" stroke-opacity="0.88" />
      <path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}"
        fill="none" stroke="${strokeColor}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="11" fill="#13201b" stroke="rgba(255,255,255,0.6)" stroke-width="1.5" />
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="#f8faf5" font-size="11" font-family="sans-serif">${edge.order}</text>
    `);
  }

  // Duck Nodes
  for (const [id, pos] of positions.entries()) {
    const p = participantMap.get(id);
    if (!p) continue;
    const color = getDuckColor(p.duckColorId);
    const isRoot = rootSet.has(p.id);

    parts.push(`<g transform="translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})">`);
    parts.push(`<circle cx="0" cy="0" r="39" fill="rgba(0,0,0,0.22)" stroke="${color.stroke}" stroke-opacity="0.65" stroke-width="2" />`);
    parts.push(`<g transform="translate(-31, -31) scale(0.62)">${renderDuckSvgGroup(p.duckShape, p.duckColorId)}</g>`);
    if (isRoot) {
      parts.push(`<rect x="-24" y="-55" width="48" height="20" rx="9" fill="rgba(245, 158, 11, 0.35)" stroke="#fcd34d" stroke-width="1.2" />`);
      parts.push(`<text x="0" y="-44.5" text-anchor="middle" dominant-baseline="central" fill="#fde68a" font-size="10" font-weight="bold" font-family="sans-serif">Root</text>`);
    }
    parts.push(`
      <rect x="-58" y="42" width="116" height="28" rx="8" fill="rgba(0,0,0,0.58)" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />
      <text x="0" y="56" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="15" font-weight="bold" font-family="sans-serif">
        ${escapeXml(p.name)}
      </text>
    `);
    parts.push(`</g>`);
  }

  parts.push(`</g>`);

  // Footer
  const loopSummary = components.filter((c) => c.isClosedLoop).length;
  parts.push(`
    <text x="${width / 2}" y="${height - 18}" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-size="14" font-family="sans-serif">
      ${participants.length} Ducks • ${edges.length} Gifts Given • ${loopSummary} Closed Loop(s)
    </text>
  `);
  parts.push(`</svg>`);

  return parts.join('\n');
}

export function downloadSvg(svgString: string, filename = 'secret-santa-ducks.svg') {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadPngFromSvg(svgString: string, filename = 'secret-santa-ducks.png') {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = (e) => reject(e);
    img.src = url;
  });

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = filename;
    a.click();
  }
  URL.revokeObjectURL(url);
}
