import React, { useState } from 'react';
import SetupScreen  from './components/SetupScreen';
import CameraScreen from './components/CameraScreen';
import ResultScreen from './components/ResultScreen';
import './App.css';

/**
 * App Root — điều hướng giữa 3 màn hình bằng state
 *
 * Luồng: setup → camera → result → (retry) → setup
 */
function App() {
  // 'setup' | 'camera' | 'result'
  const [screen,   setScreen]   = useState('setup');
  const [settings, setSettings] = useState(null);
  const [photos,   setPhotos]   = useState([]);

  // Người dùng nhấn "Bắt đầu" ở màn Setup
  function handleStart(cfg) {
    setSettings(cfg);
    setScreen('camera');
  }

  // Chụp xong, nhận mảng ảnh base64
  function handleDone(imgs) {
    setPhotos(imgs);
    setScreen('result');
  }

  // Quay lại từ đầu
  function handleRetry() {
    setPhotos([]);
    setScreen('setup');
  }

  return (
    <div className="app">
      {screen === 'setup'  && <SetupScreen  onStart={handleStart} />}
      {screen === 'camera' && <CameraScreen settings={settings} onDone={handleDone} />}
      {screen === 'result' && <ResultScreen photos={photos} settings={settings} onRetry={handleRetry} />}
    </div>
  );
}

export default App;
