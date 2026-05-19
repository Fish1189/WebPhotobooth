import React, { useState, useRef, useEffect } from 'react';
import './CameraScreen.css';

// Tỉ lệ ảnh chụp theo layout
// cols/rows càng lớn hơn 1 → ảnh ngang, nhỏ hơn 1 → ảnh dọc
const LAYOUT_RATIO = {
  vertical:   { w: 3, h: 4 },  // ảnh dọc
  horizontal: { w: 4, h: 3 },  // ảnh ngang
  '2x2':      { w: 1, h: 1 },  // vuông
  '2x3':      { w: 3, h: 4 },  // dọc
  '3x2':      { w: 4, h: 3 },  // ngang
};

/**
 * Màn hình 2: Camera + Đếm ngược + Tự động chụp
 * Props:
 *   settings  — { count, layoutId, frameId, patternId }
 *   onDone(photos) — trả về mảng base64
 */
function CameraScreen({ settings, onDone }) {
  const videoRef  = useRef(null);
  const streamRef = useRef(null);

  const [photos,    setPhotos]    = useState([]);
  const [countdown, setCountdown] = useState(null);
  const [flash,     setFlash]     = useState(false);
  const [status,    setStatus]    = useState('Đang mở camera...');
  const [running,   setRunning]   = useState(false);

  // Lấy tỉ lệ video theo layout
  const ratio = LAYOUT_RATIO[settings.layoutId] || { w: 3, h: 4 };
  const videoAspect = `${ratio.w} / ${ratio.h}`;

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1080 }, height: { ideal: 1080 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setStatus('Sẵn sàng! Nhấn nút để bắt đầu.');
      } catch (err) {
        setStatus('⚠️ Không mở được camera: ' + err.message);
      }
    }
    startCamera();
    return () => { streamRef.current?.getTracks().forEach(t => t.stop()); };
  }, []);

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  // Chụp 1 ảnh — crop đúng tỉ lệ theo layout
  function capturePhoto() {
    const video = videoRef.current;
    const vw = video.videoWidth  || 1080;
    const vh = video.videoHeight || 1080;

    // Tính crop để giữ đúng tỉ lệ w:h
    const targetRatio = ratio.w / ratio.h;
    const videoRatio  = vw / vh;

    let cropW, cropH, cropX, cropY;
    if (videoRatio > targetRatio) {
      // Video rộng hơn cần → crop 2 bên trái/phải
      cropH = vh;
      cropW = Math.round(vh * targetRatio);
      cropX = Math.round((vw - cropW) / 2);
      cropY = 0;
    } else {
      // Video cao hơn cần → crop trên/dưới
      cropW = vw;
      cropH = Math.round(vw / targetRatio);
      cropX = 0;
      cropY = Math.round((vh - cropH) / 2);
    }

    const canvas = document.createElement('canvas');
    canvas.width  = cropW;
    canvas.height = cropH;
    const ctx = canvas.getContext('2d');

    // Flip ngang
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    return canvas.toDataURL('image/jpeg', 0.92);
  }

  async function startSession() {
    if (running) return;
    setRunning(true);
    const capturedPhotos = [];

    for (let i = 0; i < settings.count; i++) {
      setStatus(`Ảnh ${i + 1} / ${settings.count}`);

      for (let c = 3; c >= 1; c--) {
        setCountdown(c);
        await sleep(900);
      }
      setCountdown(null);

      setFlash(true);
      await sleep(150);
      setFlash(false);

      const dataUrl = capturePhoto();
      capturedPhotos.push(dataUrl);
      setPhotos([...capturedPhotos]);

      if (i < settings.count - 1) await sleep(1200);
    }

    setStatus('Hoàn thành! Đang ghép ảnh...');
    await sleep(400);
    streamRef.current?.getTracks().forEach(t => t.stop());
    onDone(capturedPhotos);
  }

  return (
    <div className="camera-screen">
      <div className="camera-header">
        <div className="camera-title">Camera</div>
        <div className="camera-subtitle">{status}</div>
      </div>

      {/* Khung video — tỉ lệ thay đổi theo layout */}
      <div className="video-wrap" style={{ aspectRatio: videoAspect }}>
        <video ref={videoRef} autoPlay playsInline muted />
        {countdown !== null && (
          <div className="countdown-overlay">
            <div className="countdown-num" key={countdown}>{countdown}</div>
          </div>
        )}
        {flash && <div className="flash" />}
      </div>

      {/* Thumbnails */}
      <div className="photo-strip-preview">
        {Array.from({ length: settings.count }).map((_, i) =>
          photos[i]
            ? <img key={i} src={photos[i]} className="thumb" alt={`Ảnh ${i + 1}`} />
            : <div key={i} className="thumb-empty" />
        )}
      </div>

      {/* Progress bar */}
      <div className="progress-bar-wrap">
        <div
          className="progress-bar"
          style={{ width: `${(photos.length / settings.count) * 100}%` }}
        />
      </div>

      {!running && (
        <button className="start-btn" onClick={startSession}>
          Bắt đầu chụp ({settings.count} ảnh)
        </button>
      )}
    </div>
  );
}

export default CameraScreen;