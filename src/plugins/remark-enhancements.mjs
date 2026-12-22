import { visit } from 'unist-util-visit';

const COLORS = {
  bg: '#FFFFFF',
  text: '#0F1419',
  secondary: '#536471',
  line: '#CFD9DE',
  fill: '#F7F9F9',
  accent: '#1B3A6B',
  seriesPalette: ['#1B3A6B', '#536471', '#8A9AA6', '#0F1419'],
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseChartBlock(raw) {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const sepIndex = normalized.indexOf('\n---');

  if (sepIndex === -1) {
    throw new Error(
      'Invalid chart block: expected a "---" line separating metadata (type, title, source) from CSV data.'
    );
  }

  const metaPart = normalized.slice(0, sepIndex).trim();
  const csvPart = normalized
    .slice(sepIndex + 4)
    .replace(/^-+/, '')
    .trim();

  const meta = {
    type: 'bar',
    title: '',
    source: '',
    unit: '',
    yMin: null,
    yMax: null,
  };

  for (const line of metaPart.split('\n')) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const val = line.slice(colon + 1).trim();
    if (key === 'type') meta.type = val.toLowerCase();
    else if (key === 'title') meta.title = val;
    else if (key === 'source') meta.source = val;
    else if (key === 'unit') meta.unit = val;
    else if (key === 'ymin' && val !== '') meta.yMin = Number(val);
    else if (key === 'ymax' && val !== '') meta.yMax = Number(val);
  }

  if (meta.type !== 'bar' && meta.type !== 'line') {
    throw new Error(`Unsupported chart type "${meta.type}". Use "bar" or "line".`);
  }

  const csvLines = csvPart
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (csvLines.length < 2) {
    throw new Error('Invalid chart block: CSV must contain a header row and at least one data row.');
  }

  const headers = parseCsvLine(csvLines[0]);
  if (headers.length < 2) {
    throw new Error('Invalid chart block: CSV must have at least two columns (label, value).');
  }

  const seriesNames = headers.slice(1);
  const labels = [];
  const seriesValues = seriesNames.map(() => []);

  for (let i = 1; i < csvLines.length; i++) {
    const cols = parseCsvLine(csvLines[i]);
    if (!cols[0]) continue;
    labels.push(cols[0]);
    for (let s = 0; s < seriesNames.length; s++) {
      const rawVal = (cols[s + 1] ?? '').replace(/,/g, '').replace(/%$/, '');
      const num = Number(rawVal);
      if (Number.isNaN(num)) {
        throw new Error(
          `Invalid numeric value "${cols[s + 1]}" for series "${seriesNames[s]}" at row "${cols[0]}".`
        );
      }
      seriesValues[s].push(num);
    }
  }

  return { meta, seriesNames, labels, seriesValues };
}

function niceTicks(minVal, maxVal, targetCount = 4) {
  if (minVal === maxVal) {
    return { min: minVal - 1, max: maxVal + 1, ticks: [minVal - 1, minVal, maxVal + 1] };
  }
  const range = maxVal - minVal;
  const roughStep = range / targetCount;
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  let step;
  if (norm <= 1) step = 1 * mag;
  else if (norm <= 2) step = 2 * mag;
  else if (norm <= 2.5) step = 2.5 * mag;
  else if (norm <= 5) step = 5 * mag;
  else step = 10 * mag;

  const min = Math.floor(minVal / step) * step;
  const max = Math.ceil(maxVal / step) * step;
  const ticks = [];
  for (let v = min; v <= max + step * 0.001; v += step) {
    ticks.push(Number(v.toFixed(6)));
  }
  return { min, max, ticks };
}

function formatTickValue(val, unit) {
  const formatted = Number.isInteger(val) ? String(val) : String(Number(val.toFixed(2)));
  if (!unit) return formatted;
  return unit === '%' ? `${formatted}%` : `${formatted} ${unit}`;
}

function renderChartHtml(raw) {
  const { meta, seriesNames, labels, seriesValues } = parseChartBlock(raw);
  const allValues = seriesValues.flat();

  let dataMin = Math.min(...allValues);
  let dataMax = Math.max(...allValues);

  if (meta.type === 'bar') {
    dataMin = Math.min(0, dataMin);
    dataMax = Math.max(0, dataMax);
  }
  if (meta.yMin !== null && !Number.isNaN(meta.yMin)) dataMin = meta.yMin;
  if (meta.yMax !== null && !Number.isNaN(meta.yMax)) dataMax = meta.yMax;

  const { min: yMin, max: yMax, ticks } = niceTicks(dataMin, dataMax, 4);

  const width = 600;
  const height = 300;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 46;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yToPx = (val) => padTop + ((yMax - val) / (yMax - yMin || 1)) * plotH;
  const zeroY = yToPx(0);

  let svgContent = '';

  // Horizontal gridlines and Y-axis tick labels
  for (const t of ticks) {
    const y = yToPx(t);
    const isZero = Math.abs(t) < 1e-9;
    svgContent += `<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="${isZero ? COLORS.secondary : COLORS.line}" stroke-width="${isZero ? '1' : '0.8'}" stroke-dasharray="${isZero ? 'none' : '3,3'}" />`;
    svgContent += `<text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${COLORS.secondary}" font-family="'Libre Franklin', 'Noto Serif Devanagari', sans-serif" font-size="11">${escapeHtml(formatTickValue(t, meta.unit))}</text>`;
  }

  // Decide X-axis label thinning if many categories
  const maxXLabels = 8;
  const labelStep = labels.length > maxXLabels ? Math.ceil(labels.length / maxXLabels) : 1;

  if (meta.type === 'bar') {
    const groupW = plotW / labels.length;
    const groupInnerW = groupW * 0.72;
    const seriesCount = seriesNames.length;
    const barGap = seriesCount > 1 ? 3 : 0;
    const barW = Math.max(4, (groupInnerW - barGap * (seriesCount - 1)) / seriesCount);

    for (let i = 0; i < labels.length; i++) {
      const groupStart = padLeft + i * groupW + (groupW - groupInnerW) / 2;
      for (let s = 0; s < seriesCount; s++) {
        const val = seriesValues[s][i];
        const x = groupStart + s * (barW + barGap);
        const yVal = yToPx(val);
        const barY = val >= 0 ? yVal : zeroY;
        const barH = Math.max(1, Math.abs(zeroY - yVal));
        const fill = COLORS.seriesPalette[s % COLORS.seriesPalette.length];

        svgContent += `<rect x="${x.toFixed(1)}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${fill}" rx="1"><title>${escapeHtml(`${labels[i]} — ${seriesNames[s]}: ${formatTickValue(val, meta.unit)}`)}</title></rect>`;

        // Direct value labels when single series and modest bar count
        if (seriesCount === 1 && labels.length <= 8) {
          const labelY = val >= 0 ? barY - 6 : barY + barH + 13;
          svgContent += `<text x="${(x + barW / 2).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="${COLORS.text}" font-family="'Libre Franklin', 'Noto Serif Devanagari', sans-serif" font-size="11" font-weight="500">${escapeHtml(formatTickValue(val, meta.unit))}</text>`;
        }
      }

      if (i % labelStep === 0 || i === labels.length - 1) {
        const cx = padLeft + i * groupW + groupW / 2;
        svgContent += `<text x="${cx.toFixed(1)}" y="${height - padBottom + 20}" text-anchor="middle" fill="${COLORS.secondary}" font-family="'Libre Franklin', 'Noto Serif Devanagari', sans-serif" font-size="11">${escapeHtml(labels[i])}</text>`;
      }
    }
  } else {
    // Line chart
    const xForIndex = (i) =>
      labels.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (labels.length - 1)) * plotW;

    for (let s = 0; s < seriesNames.length; s++) {
      const color = COLORS.seriesPalette[s % COLORS.seriesPalette.length];
      const points = seriesValues[s].map((val, i) => ({
        x: xForIndex(i),
        y: yToPx(val),
        val,
        label: labels[i],
      }));

      const pathD = points
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
        .join(' ');

      svgContent += `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />`;

      for (const pt of points) {
        svgContent += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="3.5" fill="${COLORS.bg}" stroke="${color}" stroke-width="2"><title>${escapeHtml(`${pt.label} — ${seriesNames[s]}: ${formatTickValue(pt.val, meta.unit)}`)}</title></circle>`;
      }
    }

    for (let i = 0; i < labels.length; i++) {
      if (i % labelStep === 0 || i === labels.length - 1) {
        const x = xForIndex(i);
        const anchor = i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle';
        svgContent += `<text x="${x.toFixed(1)}" y="${height - padBottom + 20}" text-anchor="${anchor}" fill="${COLORS.secondary}" font-family="'Libre Franklin', 'Noto Serif Devanagari', sans-serif" font-size="11">${escapeHtml(labels[i])}</text>`;
      }
    }
  }

  const legendHtml =
    seriesNames.length > 1
      ? `<div class="chart-legend">${seriesNames
          .map(
            (name, s) =>
              `<span class="chart-legend-item"><span class="chart-legend-swatch" style="background:${COLORS.seriesPalette[s % COLORS.seriesPalette.length]}"></span>${escapeHtml(name)}</span>`
          )
          .join('')}</div>`
      : '';

  const titleHtml = meta.title ? `<div class="chart-title">${escapeHtml(meta.title)}</div>` : '';
  const sourceHtml = meta.source
    ? `<figcaption class="chart-source">Source: ${escapeHtml(meta.source)}</figcaption>`
    : '';
  const ariaLabel = meta.title
    ? `${meta.type === 'bar' ? 'Bar' : 'Line'} chart: ${meta.title}`
    : `${meta.type === 'bar' ? 'Bar' : 'Line'} chart`;

  return `<figure class="chart-figure">
${titleHtml}
${legendHtml}
<div class="chart-svg-wrap">
  <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(ariaLabel)}" xmlns="http://www.w3.org/2000/svg">
    <title>${escapeHtml(ariaLabel)}</title>
    ${svgContent}
  </svg>
</div>
${sourceHtml}
</figure>`;
}

/**
 * Remark plugin: convert ```chart fenced blocks into static, responsive SVG charts from CSV.
 */
export function remarkCharts() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      if (node.lang?.toLowerCase() !== 'chart') return;
      const html = renderChartHtml(node.value);
      parent.children[index] = {
        type: 'html',
        value: html,
      };
    });
  };
}

/**
 * Remark plugin: convert ```mermaid fenced blocks into client-hydrated diagram containers.
 */
export function remarkMermaid() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      if (node.lang?.toLowerCase() !== 'mermaid') return;
      const encoded = escapeHtml(node.value.trim());
      parent.children[index] = {
        type: 'html',
        value: `<figure class="mermaid-figure"><div class="mermaid-diagram" data-mermaid="${encoded}"><pre class="mermaid-fallback"><code>${encoded}</code></pre></div></figure>`,
      };
    });
  };
}

function prefixBasePath(url, base) {
  if (!url || !base) return url;
  const cleanBase = base.replace(/\/$/, '');
  if (
    url.startsWith('/') &&
    !url.startsWith('//') &&
    url !== cleanBase &&
    !url.startsWith(`${cleanBase}/`)
  ) {
    return `${cleanBase}${url}`;
  }
  return url;
}

/**
 * Remark plugin:
 * 1) Prefix root-relative image URLs with the Astro base path.
 * 2) Render standalone paragraphs containing a single image as <figure> with <figcaption>.
 * 3) Wrap tables in a horizontally scrollable keyboard-accessible container.
 */
export function remarkImagesAndTables(options = {}) {
  const base = options.base || '';

  return (tree) => {
    visit(tree, 'image', (node) => {
      node.url = prefixBasePath(node.url, base);
    });

    visit(tree, 'paragraph', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      if (node.children.length === 1 && node.children[0].type === 'image') {
        const img = node.children[0];
        const src = escapeHtml(prefixBasePath(img.url, base));
        const alt = escapeHtml(img.alt || '');
        const caption = img.title ? `<figcaption>${escapeHtml(img.title)}</figcaption>` : '';
        parent.children[index] = {
          type: 'html',
          value: `<figure class="article-figure"><img src="${src}" alt="${alt}" loading="lazy" decoding="async" />${caption}</figure>`,
        };
      }
    });

    // Also rewrite raw <img src="/..."> inside HTML nodes if present
    visit(tree, 'html', (node) => {
      if (node.value && base && node.value.includes('<img ')) {
        node.value = node.value.replace(
          /(<img\b[^>]*\bsrc=["'])(\/(?!\/)[^"']*)(["'])/gi,
          (_, prefix, src, suffix) => `${prefix}${prefixBasePath(src, base)}${suffix}`
        );
      }
    });

    // Wrap tables in a scrollable container for mobile viewports
    visit(tree, 'table', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      parent.children.splice(
        index,
        1,
        {
          type: 'html',
          value: '<div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable table">',
        },
        node,
        {
          type: 'html',
          value: '</div>',
        }
      );
      return index + 3;
    });
  };
}
