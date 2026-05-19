// ─────────────────────────────────────────────
// FRAMES — khung ảnh
// type: 'simple' | 'corner' | 'pattern' | 'polaroid'
// color: màu viền (dùng cho simple/corner/polaroid)
// accent: màu hoa văn (dùng cho pattern)
// ─────────────────────────────────────────────
export const FRAMES = [
  // Không frame
  { id: 'none', label: 'Không', type: 'none' },

  // --- Hướng A: viền màu (simple + corner) ---
  { id: 'red',      label: 'Đỏ hồng',  type: 'corner',  color: '#c9695e' },
  { id: 'pink',     label: 'Hồng',     type: 'corner',  color: '#e8a0b0' },
  { id: 'rose',     label: 'Hoa hồng', type: 'corner',  color: '#d4506a' },
  { id: 'purple',   label: 'Tím',      type: 'corner',  color: '#7b6db5' },
  { id: 'lavender', label: 'Lavender', type: 'simple',  color: '#a990d4' },
  { id: 'blue',     label: 'Xanh biển',type: 'corner',  color: '#3a7bc8' },
  { id: 'teal',     label: 'Xanh ngọc',type: 'simple',  color: '#3a9e8a' },
  { id: 'green',    label: 'Xanh lá',  type: 'corner',  color: '#4a9e7a' },
  { id: 'yellow',   label: 'Vàng',     type: 'simple',  color: '#e8c050' },
  { id: 'orange',   label: 'Cam',      type: 'corner',  color: '#e07840' },
  { id: 'brown',    label: 'Nâu',      type: 'simple',  color: '#8b6355' },
  { id: 'black',    label: 'Đen',      type: 'corner',  color: '#2a1e1a' },
  { id: 'white',    label: 'Trắng',    type: 'simple',  color: '#e8e0d8' },

  // --- Hướng B: hoa văn trang trí ---
  { id: 'floral',   label: '✿ Hoa',    type: 'pattern', accent: '#d4506a', symbol: '✿' },
  { id: 'star',     label: '★ Sao',    type: 'pattern', accent: '#e8b830', symbol: '★' },
  { id: 'heart',    label: '♥ Tim',    type: 'pattern', accent: '#e8a0b0', symbol: '♥' },
  { id: 'leaf',     label: '✦ Lá',     type: 'pattern', accent: '#4a9e7a', symbol: '✦' },
  { id: 'dot',      label: '• Chấm',   type: 'pattern', accent: '#7b6db5', symbol: '•' },

  // --- Hướng C: Polaroid ---
  { id: 'polaroid-white',  label: 'Polaroid',       type: 'polaroid', bg: '#ffffff', shadow: true  },
  { id: 'polaroid-cream',  label: 'Polaroid Kem',   type: 'polaroid', bg: '#fdf6f0', shadow: true  },
  { id: 'polaroid-pink',   label: 'Polaroid Hồng',  type: 'polaroid', bg: '#fce8f0', shadow: false },
  { id: 'polaroid-black',  label: 'Polaroid Đen',   type: 'polaroid', bg: '#2a2020', shadow: false },
];

// ─────────────────────────────────────────────
// PATTERNS — nền
// type: 'solid' | 'gradient' | 'dots' | 'stripes' |
//        'grid' | 'checker' | 'floral' | 'stars' | 'grain'
// ─────────────────────────────────────────────
export const PATTERNS = [
  // Solid màu
  { id: 'white',     label: 'Trắng',      type: 'solid',    color: '#ffffff' },
  { id: 'cream',     label: 'Kem',        type: 'solid',    color: '#fdf6f0' },
  { id: 'pink',      label: 'Hồng nhạt',  type: 'solid',    color: '#f9e0e8' },
  { id: 'rose',      label: 'Hồng đậm',   type: 'solid',    color: '#f0c0d0' },
  { id: 'lavender',  label: 'Tím nhạt',   type: 'solid',    color: '#e8e0f8' },
  { id: 'sky',       label: 'Xanh da trời',type:'solid',    color: '#ddf0fb' },
  { id: 'mint',      label: 'Bạc hà',     type: 'solid',    color: '#d8f0e8' },
  { id: 'sage',      label: 'Xanh sage',  type: 'solid',    color: '#d8e8d5' },
  { id: 'yellow',    label: 'Vàng nhạt',  type: 'solid',    color: '#fdf5d0' },
  { id: 'peach',     label: 'Đào',        type: 'solid',    color: '#fde0c8' },
  { id: 'brown',     label: 'Be',         type: 'solid',    color: '#ede0d4' },
  { id: 'gray',      label: 'Xám',        type: 'solid',    color: '#eeeae8' },
  { id: 'black',     label: 'Đen',        type: 'solid',    color: '#1e1a18' },

  // Gradient pastel
  { id: 'grad-pink-purple', label: 'Hồng → Tím',   type: 'gradient', from: '#fce4ec', to: '#e8eaf6' },
  { id: 'grad-blue-green',  label: 'Xanh → Bạc hà',type: 'gradient', from: '#e0f7fa', to: '#e8f5e0' },
  { id: 'grad-yellow-pink', label: 'Vàng → Hồng',  type: 'gradient', from: '#fff9c4', to: '#fce4ec' },
  { id: 'grad-purple-blue', label: 'Tím → Xanh',   type: 'gradient', from: '#f3e5f5', to: '#e3f2fd' },
  { id: 'grad-peach-cream', label: 'Đào → Kem',     type: 'gradient', from: '#ffe0cc', to: '#fff8f0' },
  { id: 'grad-mint-sky',    label: 'Bạc hà → Trời', type: 'gradient', from: '#d0f0e8', to: '#d8eeff' },

  // Pattern hoa văn
  { id: 'dots',      label: 'Chấm',       type: 'dots',     color: '#fff0f5', dot: 'rgba(200,100,140,0.28)' },
  { id: 'stripes',   label: 'Sọc',        type: 'stripes',  color: '#f0f8ff', line: 'rgba(80,130,200,0.18)' },
  { id: 'grid',      label: 'Kẻ ô',       type: 'grid',     color: '#f5fff0', line: 'rgba(60,140,80,0.15)'  },
  { id: 'checker',   label: 'Bàn cờ',     type: 'checker',  c1: '#eef3ff',    c2: '#ffffff' },
  { id: 'checker-pink', label: 'Bàn cờ hồng', type: 'checker', c1: '#ffe8f0', c2: '#ffffff' },
  { id: 'floral',    label: 'Hoa nhí',    type: 'floral',   color: '#fff5f8', accent: '#e070a0' },
  { id: 'stars',     label: 'Ngôi sao',   type: 'stars',    color: '#fefaf0', accent: '#e8b830' },
  { id: 'hearts',    label: 'Trái tim',   type: 'hearts',   color: '#fff5f8', accent: '#e87090' },
  { id: 'grain',     label: 'Giấy cũ',   type: 'grain',    color: '#f5f0e8' },
];