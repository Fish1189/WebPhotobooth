import React, { useState, useRef, useEffect } from 'react';
import { FRAMES, PATTERNS } from '../config';
import { drawBackground, drawFrame } from '../canvasHelpers';
import './SetupScreen.css';

const LAYOUTS = {
  2: [
    { id: 'vertical',   label: 'Dọc',  cols: 1, rows: 2 },
    { id: 'horizontal', label: 'Ngang', cols: 2, rows: 1 },
  ],
  3: [
    { id: 'vertical',   label: 'Dọc',  cols: 1, rows: 3 },
    { id: 'horizontal', label: 'Ngang', cols: 3, rows: 1 },
  ],
  4: [
    { id: 'vertical',   label: 'Dọc',  cols: 1, rows: 4 },
    { id: 'horizontal', label: 'Ngang', cols: 4, rows: 1 },
    { id: '2x2',        label: '2×2',  cols: 2, rows: 2 },
  ],
  6: [
    { id: 'vertical',   label: 'Dọc',  cols: 1, rows: 6 },
    { id: 'horizontal', label: 'Ngang', cols: 6, rows: 1 },
    { id: '2x3',        label: '2×3',  cols: 2, rows: 3 },
    { id: '3x2',        label: '3×2',  cols: 3, rows: 2 },
  ],
};

// Nhóm frame để hiển thị theo section
const FRAME_GROUPS = [
  { label: 'Không frame', ids: ['none'] },
  { label: 'Viền màu', ids: ['red','pink','rose','purple','lavender','blue','teal','green','yellow','orange','brown','black','white'] },
  { label: 'Hoa văn', ids: ['floral','star','heart','leaf','dot'] },
  { label: 'Polaroid', ids: ['polaroid-white','polaroid-cream','polaroid-pink','polaroid-black'] },
];

// Nhóm pattern
const PATTERN_GROUPS = [
  { label: 'Màu solid', ids: ['white','cream','pink','rose','lavender','sky','mint','sage','yellow','peach','brown','gray','black'] },
  { label: 'Gradient', ids: ['grad-pink-purple','grad-blue-green','grad-yellow-pink','grad-purple-blue','grad-peach-cream','grad-mint-sky'] },
  { label: 'Pattern', ids: ['dots','stripes','grid','checker','checker-pink','floral','stars','hearts','grain'] },
];

// Màu preview cho từng frame (dùng cho swatch)
function getFrameSwatchColor(f) {
  if (f.type === 'none')     return 'transparent';
  if (f.color)               return f.color;
  if (f.accent)              return f.accent;
  if (f.bg)                  return f.bg;
  return '#ccc';
}

// Màu preview cho pattern swatch
function getPatternSwatchStyle(p) {
  if (p.type === 'solid')    return { background: p.color };
  if (p.type === 'gradient') return { background: `linear-gradient(135deg, ${p.from}, ${p.to})` };
  if (p.type === 'checker')  return { background: `repeating-conic-gradient(${p.c1} 0% 25%, ${p.c2} 0% 50%) 0 0 / 12px 12px` };
  if (p.type === 'dots')     return { background: p.color };
  if (p.type === 'stripes')  return { background: p.color };
  if (p.type === 'grid')     return { background: p.color };
  if (p.type === 'floral')   return { background: p.color };
  if (p.type === 'stars')    return { background: p.color };
  if (p.type === 'hearts')   return { background: p.color };
  if (p.type === 'grain')    return { background: p.color };
  return { background: '#eee' };
}

// ─────────────────────────────────────────────
// Preview canvas
// ─────────────────────────────────────────────
function StripPreview({ count, layoutId, frameId, patternId }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    document.fonts.ready.then(() => {
      const ctx = canvas.getContext('2d');

      const CELL_W = 120;
      const CELL_H = 90;
      const PAD    = 10;
      const GAP    = 6;
      const FOOTER = 20;

      const layout = LAYOUTS[count].find(l => l.id === layoutId) || LAYOUTS[count][0];
      const { cols, rows } = layout;

      canvas.width  = PAD * 2 + cols * CELL_W + (cols - 1) * GAP;
      canvas.height = PAD * 2 + rows * CELL_H + (rows - 1) * GAP + FOOTER;

      drawBackground(ctx, canvas.width, canvas.height, patternId);

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = PAD + col * (CELL_W + GAP);
        const y = PAD + row * (CELL_H + GAP);

        ctx.fillStyle = 'rgba(180,150,140,0.18)';
        ctx.beginPath();
        ctx.roundRect(x, y, CELL_W, CELL_H, 4);
        ctx.fill();

        ctx.fillStyle = 'rgba(150,110,100,0.3)';
        ctx.font = `${CELL_H * 0.28}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('◎', x + CELL_W / 2, y + CELL_H / 2);

        ctx.fillStyle = 'rgba(120,80,70,0.45)';
        ctx.font = "10px 'Be Vietnam Pro', sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(`ảnh ${i + 1}`, x + CELL_W / 2, y + CELL_H - 6);
      }

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = PAD + col * (CELL_W + GAP);
        const y = PAD + row * (CELL_H + GAP);
        ctx.save();
        ctx.translate(x, y);
        drawFrame(ctx, CELL_W, CELL_H, frameId);
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(120,80,70,0.35)';
      ctx.font = "9px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText('✿ photobooth', canvas.width / 2, canvas.height - 4);
    });
  }, [count, layoutId, frameId, patternId]);

  return (
    <div className="preview-wrap">
      <div className="preview-label">Xem trước</div>
      <div className="preview-box">
        <canvas ref={canvasRef} className="preview-canvas" />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SetupScreen
// ─────────────────────────────────────────────
function SetupScreen({ onStart }) {
  const [count,     setCount]     = useState(4);
  const [layoutId,  setLayoutId]  = useState('vertical');
  const [frameId,   setFrameId]   = useState('red');
  const [patternId, setPatternId] = useState('cream');

  function handleCountChange(n) {
    setCount(n);
    setLayoutId(LAYOUTS[n][0].id);
  }

  return (
    <div className="setup-screen">
      <h1 className="setup-title">✿ Photobooth</h1>
      <p className="setup-subtitle">chụp ảnh · ghép strip · tải về ngay</p>

      <div className="setup-layout">

        {/* CỘT TRÁI */}
        <div className="setup-controls">

          {/* Số ảnh */}
          <div className="section">
            <div className="section-label">Số ảnh</div>
            <div className="option-row">
              {[2, 3, 4, 6].map(n => (
                <button
                  key={n}
                  className={`option-btn ${count === n ? 'active' : ''}`}
                  onClick={() => handleCountChange(n)}
                >
                  {n} ảnh
                </button>
              ))}
            </div>
          </div>

          {/* Kiểu layout */}
          <div className="section">
            <div className="section-label">Kiểu</div>
            <div className="option-row">
              {LAYOUTS[count].map(l => (
                <button
                  key={l.id}
                  className={`option-btn ${layoutId === l.id ? 'active' : ''}`}
                  onClick={() => setLayoutId(l.id)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Frame — hiển thị theo nhóm, dùng swatch màu */}
          <div className="section">
            <div className="section-label">Frame</div>
            {FRAME_GROUPS.map(group => {
              const frames = group.ids.map(id => FRAMES.find(f => f.id === id)).filter(Boolean);
              return (
                <div key={group.label} className="swatch-group">
                  <div className="swatch-group-label">{group.label}</div>
                  <div className="swatch-row">
                    {frames.map(f => (
                      <button
                        key={f.id}
                        className={`swatch-btn ${frameId === f.id ? 'active' : ''}`}
                        onClick={() => setFrameId(f.id)}
                        title={f.label}
                        style={{
                          background: f.type === 'none' ? 'transparent' : undefined,
                          border: f.type === 'none' ? '1.5px dashed #d0b8a8' : undefined,
                        }}
                      >
                        {f.type === 'none' ? (
                          <span style={{ fontSize: 11, color: '#b08070' }}>✕</span>
                        ) : f.type === 'pattern' ? (
                          <span style={{ fontSize: 13, color: f.accent }}>{f.symbol}</span>
                        ) : f.type === 'polaroid' ? (
                          <span style={{ fontSize: 9, color: f.bg === '#2a2020' ? '#fff' : '#888', background: f.bg, display: 'block', width: '100%', height: '100%', borderRadius: 5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>▣</span>
                        ) : (
                          <span style={{ display: 'block', width: '100%', height: '100%', background: f.color, borderRadius: 5 }} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Nền — hiển thị theo nhóm */}
          <div className="section">
            <div className="section-label">Nền</div>
            {PATTERN_GROUPS.map(group => {
              const pats = group.ids.map(id => PATTERNS.find(p => p.id === id)).filter(Boolean);
              return (
                <div key={group.label} className="swatch-group">
                  <div className="swatch-group-label">{group.label}</div>
                  <div className="swatch-row">
                    {pats.map(p => (
                      <button
                        key={p.id}
                        className={`swatch-btn ${patternId === p.id ? 'active' : ''}`}
                        onClick={() => setPatternId(p.id)}
                        title={p.label}
                        style={getPatternSwatchStyle(p)}
                      >
                        {(p.type === 'floral') && <span style={{fontSize:11,color:p.accent}}>✿</span>}
                        {(p.type === 'stars')  && <span style={{fontSize:11,color:p.accent}}>★</span>}
                        {(p.type === 'hearts') && <span style={{fontSize:11,color:p.accent}}>♥</span>}
                        {(p.type === 'dots')   && <span style={{fontSize:8,color:p.dot}}>●●<br/>●●</span>}
                        {(p.type === 'grain')  && <span style={{fontSize:9,color:'#a09080',letterSpacing:1}}>░░</span>}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            className="start-btn"
            onClick={() => onStart({ count, layoutId, frameId, patternId })}
          >
            Bắt đầu chụp →
          </button>
        </div>

        {/* CỘT PHẢI: preview */}
        <StripPreview
          count={count}
          layoutId={layoutId}
          frameId={frameId}
          patternId={patternId}
        />

      </div>
    </div>
  );
}

export default SetupScreen;