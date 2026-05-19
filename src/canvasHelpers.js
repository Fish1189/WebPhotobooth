import { FRAMES, PATTERNS } from './config';

// ─────────────────────────────────────────────
// drawBackground — vẽ nền lên canvas
// ─────────────────────────────────────────────
export function drawBackground(ctx, w, h, patternId) {
  const cfg = PATTERNS.find(p => p.id === patternId) || PATTERNS[0];

  // Helper: fill màu nền trước
  function fillBase(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
  }

  switch (cfg.type) {

    case 'solid':
      fillBase(cfg.color);
      break;

    case 'gradient': {
      fillBase(cfg.from);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, cfg.from);
      g.addColorStop(1, cfg.to);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      break;
    }

    case 'dots':
      fillBase(cfg.color);
      ctx.fillStyle = cfg.dot;
      for (let y = 14; y < h; y += 22)
        for (let x = 14; x < w; x += 22) {
          ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
        }
      break;

    case 'stripes':
      fillBase(cfg.color);
      ctx.strokeStyle = cfg.line;
      ctx.lineWidth = 2;
      for (let x = 0; x < w + h; x += 18) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - h, h); ctx.stroke();
      }
      break;

    case 'grid':
      fillBase(cfg.color);
      ctx.strokeStyle = cfg.line;
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 20) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      break;

    case 'checker': {
      const sz = Math.round(w / 10); // ô vuông = 1/10 chiều rộng
      for (let y = 0; y < h; y += sz)
        for (let x = 0; x < w; x += sz) {
          ctx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? cfg.c1 : cfg.c2;
          ctx.fillRect(x, y, sz, sz);
        }
      break;
    }

    case 'floral':
      fillBase(cfg.color);
      _scatterSymbol(ctx, w, h, '✿', cfg.accent, 20, 0.6);
      break;

    case 'stars':
      fillBase(cfg.color);
      _scatterSymbol(ctx, w, h, '★', cfg.accent, 22, 0.7);
      break;

    case 'hearts':
      fillBase(cfg.color);
      _scatterSymbol(ctx, w, h, '♥', cfg.accent, 20, 0.65);
      break;

    case 'grain':
      fillBase(cfg.color);
      // Noise ngẫu nhiên — seed cố định để không nhấp nháy
      const rng = _seededRandom(42);
      for (let i = 0; i < w * h * 0.15; i++) {
        const x = rng() * w, y = rng() * h;
        const a = rng() * 0.1;
        ctx.fillStyle = `rgba(80,60,40,${a.toFixed(3)})`;
        ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      break;

    default:
      fillBase('#ffffff');
  }
}

// Rải ký hiệu đều khắp canvas
function _scatterSymbol(ctx, w, h, symbol, color, spacing, sizeRatio) {
  const fontSize = Math.round(spacing * sizeRatio);
  ctx.fillStyle = color;
  ctx.font = `${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const offset = spacing / 2;
  for (let y = offset; y < h + spacing; y += spacing)
    for (let x = offset; x < w + spacing; x += spacing)
      ctx.fillText(symbol, x, y);
}

// Random có seed — dùng cho grain để không render khác nhau mỗi lần
function _seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// ─────────────────────────────────────────────
// drawFrame — vẽ frame lên một ô ảnh
// ctx đã được translate về (0,0) của ô đó
// ─────────────────────────────────────────────
export function drawFrame(ctx, w, h, frameId) {
  if (frameId === 'none' || !frameId) return;
  const cfg = FRAMES.find(f => f.id === frameId);
  if (!cfg || cfg.type === 'none') return;

  switch (cfg.type) {

    case 'simple':
      _drawSimpleBorder(ctx, w, h, cfg.color);
      break;

    case 'corner':
      _drawSimpleBorder(ctx, w, h, cfg.color);
      _drawCorners(ctx, w, h, cfg.color);
      break;

    case 'pattern':
      _drawPatternBorder(ctx, w, h, cfg.accent, cfg.symbol);
      break;

    case 'polaroid':
      _drawPolaroid(ctx, w, h, cfg.bg, cfg.shadow);
      break;
  }
}

// Viền đơn giản
function _drawSimpleBorder(ctx, w, h, color) {
  const inset = w * 0.018;
  ctx.strokeStyle = color;
  ctx.lineWidth = w * 0.025;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
}

// Viền + trang trí góc
function _drawCorners(ctx, w, h, color) {
  const inset = w * 0.018;
  const cs = w * 0.08;
  ctx.strokeStyle = color;
  ctx.lineWidth = w * 0.02;
  [
    [inset, inset],
    [w - inset, inset],
    [inset, h - inset],
    [w - inset, h - inset],
  ].forEach(([x, y]) => {
    const sx = x === inset ? 1 : -1;
    const sy = y === inset ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(x + sx * cs, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * cs);
    ctx.stroke();
  });
}

// Viền hoa văn — rải ký hiệu dọc 4 cạnh
function _drawPatternBorder(ctx, w, h, color, symbol) {
  const margin = w * 0.04;
  const fontSize = Math.max(8, Math.round(w * 0.06));
  ctx.fillStyle = color;
  ctx.font = `${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const step = fontSize * 1.4;

  // Cạnh trên + dưới
  for (let x = margin; x < w - margin; x += step) {
    ctx.fillText(symbol, x, margin);
    ctx.fillText(symbol, x, h - margin);
  }
  // Cạnh trái + phải
  for (let y = margin * 2; y < h - margin * 2; y += step) {
    ctx.fillText(symbol, margin, y);
    ctx.fillText(symbol, w - margin, y);
  }

  // Viền mờ bên trong
  ctx.strokeStyle = color.replace(')', ', 0.3)').replace('rgb', 'rgba');
  if (color.startsWith('#')) {
    ctx.strokeStyle = color + '55';
  }
  ctx.lineWidth = 1;
  const inset = fontSize * 1.2;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
}

// Polaroid: nền trắng/cream, viền dưới dày hơn
function _drawPolaroid(ctx, w, h, bg, shadow) {
  const pad = w * 0.06;
  const bottomPad = w * 0.18; // viền dưới to hơn

  // Shadow
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.15)';
    ctx.shadowBlur  = w * 0.06;
    ctx.shadowOffsetY = w * 0.02;
  }

  // Nền polaroid
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, w * 0.02);
  ctx.fill();

  ctx.shadowBlur    = 0;
  ctx.shadowOffsetY = 0;

  // Vùng ảnh bên trong (clip)
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad - bottomPad);

  // Đường kẻ mờ cuối (vùng chữ)
  ctx.strokeStyle = 'rgba(0,0,0,0.04)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, h - bottomPad);
  ctx.lineTo(w - pad, h - bottomPad);
  ctx.stroke();
}