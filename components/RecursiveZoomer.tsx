
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ZoomSettings, ZoomLayer } from '../types';

interface RecursiveZoomerProps {
  imageSrcs: string[];
  settings: ZoomSettings;
  onSettingsChange?: (settings: ZoomSettings) => void;
  onHoverInfo: (info: string) => void;
}

const EXIT_SCALE = 40; 
const MIN_SCALE = 0.0001;
const INTERNAL_W = 1080;
const INTERNAL_H = 1920;

const RecursiveZoomer: React.FC<RecursiveZoomerProps> = ({ imageSrcs, settings, onSettingsChange, onHoverInfo }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layersRef = useRef<ZoomLayer[]>([]);
  const loadedImagesRef = useRef<HTMLImageElement[]>([]);
  const requestRef = useRef<number | undefined>(undefined);
  const lastSpawnTimeRef = useRef<number>(0);
  const spawnCounterRef = useRef<number>(0);
  const globalHueRef = useRef<number>(0);
  const isDraggingRef = useRef(false);
  
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Pre-load images for smoother performance
  useEffect(() => {
    let active = true;
    const promises = imageSrcs.map(src => {
      return new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.src = src;
        img.onload = () => active ? resolve(img) : resolve(null);
        img.onerror = () => resolve(null);
      });
    });

    Promise.all(promises).then(imgs => {
      if (!active) return;
      const validImgs = imgs.filter((i): i is HTMLImageElement => i !== null);
      loadedImagesRef.current = validImgs;
      
      if (validImgs.length > 0 && layersRef.current.length === 0) {
        layersRef.current = [{
          id: Date.now(),
          scale: 1,
          opacity: 1,
          rotation: 0,
          spawnTime: performance.now(),
          imageIndex: 0,
          rotationFactor: 1,
          focalPoint: { ...settings.focalPoint }
        }];
      }
    });

    return () => { active = false; };
  }, [imageSrcs]);

  const updateFocalPoint = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    if (!canvasRef.current || !onSettingsChange) return;
    const rect = canvasRef.current.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as MouseEvent).clientX;
      clientY = (e as MouseEvent).clientY;
    }

    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;

    const containerAspect = rect.width / rect.height;
    const internalAspect = INTERNAL_W / INTERNAL_H;

    let finalX = nx;
    let finalY = ny;

    if (containerAspect > internalAspect) {
      const scale = rect.width / INTERNAL_W;
      const visibleHeightInternal = rect.height / scale;
      const cropYInternal = (INTERNAL_H - visibleHeightInternal) / 2;
      finalY = (cropYInternal + ny * visibleHeightInternal) / INTERNAL_H;
    } else {
      const scale = rect.height / INTERNAL_H;
      const visibleWidthInternal = rect.width / scale;
      const cropXInternal = (INTERNAL_W - visibleWidthInternal) / 2;
      finalX = (cropXInternal + nx * visibleWidthInternal) / INTERNAL_W;
    }

    onSettingsChange({
      ...settings,
      focalPoint: {
        x: Math.max(0, Math.min(1, finalX)),
        y: Math.max(0, Math.min(1, finalY))
      }
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    updateFocalPoint(e);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingRef.current) {
      updateFocalPoint(e);
    }
  };

  const handleGlobalMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  useEffect(() => {
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, [handleGlobalMouseUp]);

  const animate = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d', { alpha: false });
    const images = loadedImagesRef.current;

    if (!ctx || images.length === 0) {
      requestRef.current = requestAnimationFrame(animate);
      return;
    }

    if (canvas.width !== INTERNAL_W || canvas.height !== INTERNAL_H) {
      canvas.width = INTERNAL_W;
      canvas.height = INTERNAL_H;
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, INTERNAL_W, INTERNAL_H);

    if (!settings.isPaused) {
      if (time - lastSpawnTimeRef.current > settings.spawnInterval) {
        const nextIdx = (spawnCounterRef.current + 1) % images.length;
        const rotDev = 1 + (Math.random() - 0.5) * settings.rotationDeviation * 2;
        
        layersRef.current.push({
          id: Date.now(),
          scale: settings.direction === 'in' ? MIN_SCALE * 5 : EXIT_SCALE,
          opacity: 0,
          rotation: 0,
          spawnTime: time,
          imageIndex: nextIdx,
          rotationFactor: rotDev,
          focalPoint: { ...settings.focalPoint }
        });
        spawnCounterRef.current = nextIdx;
        lastSpawnTimeRef.current = time;
      }

      layersRef.current = layersRef.current.filter(l => {
        if (settings.direction === 'in') return l.scale <= EXIT_SCALE + 10;
        return l.scale >= MIN_SCALE;
      });

      if (layersRef.current.length > settings.maxLayers) {
        layersRef.current.shift();
      }

      globalHueRef.current = (globalHueRef.current + settings.hueShiftSpeed) % 360;
      if (settings.hueShiftStrength > 0) {
        canvas.style.filter = `hue-rotate(${globalHueRef.current * settings.hueShiftStrength}deg)`;
      } else {
        canvas.style.filter = 'none';
      }

      layersRef.current.forEach(layer => {
        if (settings.direction === 'in') {
          layer.scale *= settings.speed;
        } else {
          layer.scale /= settings.speed;
        }
        layer.rotation += (settings.rotationSpeed * layer.rotationFactor);

        const age = time - layer.spawnTime;
        const fadeIn = settings.fadeTimeMs > 0 ? Math.min(1, age / settings.fadeTimeMs) : 1;
        
        let fadeOut = 1;
        if (settings.direction === 'in') {
          if (layer.scale > EXIT_SCALE - 10) {
            fadeOut = Math.max(0, 1 - (layer.scale - (EXIT_SCALE - 10)) / 10);
          }
        } else {
          if (layer.scale < 0.1) {
            fadeOut = Math.max(0, layer.scale * 10);
          }
        }
        
        layer.opacity = fadeIn * fadeOut;
      });
    }

    const renderLayer = (layer: ZoomLayer) => {
      if (layer.opacity <= 0.005) return;
      const img = images[layer.imageIndex] || images[0];
      if (!img) return;

      const drawWidth = INTERNAL_W * layer.scale;
      const drawHeight = INTERNAL_H * layer.scale;

      const lFocalX = layer.focalPoint.x * INTERNAL_W;
      const lFocalY = layer.focalPoint.y * INTERNAL_H;

      ctx.save();
      ctx.globalAlpha = layer.opacity;
      
      ctx.translate(lFocalX, lFocalY);
      
      if (layer.rotation !== 0) ctx.rotate((layer.rotation * Math.PI) / 180);
      
      ctx.imageSmoothingEnabled = settings.smoothing;
      // Using medium quality instead of high to save CPU during recording
      ctx.imageSmoothingQuality = 'medium';

      ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
      ctx.restore();
    };

    if (settings.direction === 'in') {
      for (let i = 0; i < layersRef.current.length; i++) {
        renderLayer(layersRef.current[i]);
      }
    } else {
      for (let i = layersRef.current.length - 1; i >= 0; i--) {
        renderLayer(layersRef.current[i]);
      }
    }

    requestRef.current = requestAnimationFrame(animate);
  }, [settings, isRecording]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);

  const startRecording = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Reduced recording framerate to 30fps for better system performance
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9',
      // Lowered bitrate to 10Mbps for smoother encoding
      videoBitsPerSecond: 10000000 
    });

    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zum-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-black overflow-hidden cursor-crosshair touch-none">
      <canvas 
        ref={canvasRef} 
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onTouchStart={(e) => { isDraggingRef.current = true; updateFocalPoint(e); }}
        onTouchMove={(e) => { if (isDraggingRef.current) updateFocalPoint(e); }}
        className="w-full h-full block object-cover select-none" 
        style={{ imageRendering: 'auto' }}
      />
      
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-full flex justify-center pointer-events-none">
        {!isRecording ? (
          <button
            onMouseEnter={() => onHoverInfo("Record at 1080x1920 (30fps). Recording is CPU intensive.")}
            onMouseLeave={() => onHoverInfo("Ready.")}
            onClick={startRecording}
            className="px-6 py-2 bg-black/40 border border-[#27272a] text-[#71717a] text-[9px] font-bold uppercase tracking-[0.4em] hover:text-white hover:border-white transition-all backdrop-blur-md pointer-events-auto"
          >
            Record Output
          </button>
        ) : (
          <button
            onMouseEnter={() => onHoverInfo("Finalize and save the recording.")}
            onMouseLeave={() => onHoverInfo("Ready.")}
            onClick={stopRecording}
            className="px-6 py-2 bg-white text-black text-[9px] font-bold uppercase tracking-[0.4em] transition-all pointer-events-auto"
          >
            End Recording
          </button>
        )}
      </div>

      {isRecording && (
        <div className="absolute top-6 right-6 flex items-center gap-2 text-[8px] font-bold text-white tracking-[0.2em] uppercase bg-black/60 px-3 py-1 rounded-full pointer-events-none animate-pulse">
          <div className="w-1.5 h-1.5 bg-red-600 rounded-full" />
          Recording
        </div>
      )}

      {settings.isPaused && !isRecording && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[1px] pointer-events-none">
          <div className="text-[#27272a] uppercase font-bold text-lg tracking-[1.5em] select-none italic">Static</div>
        </div>
      )}

      {!isRecording && (
        <div 
          className="absolute w-6 h-6 border border-white/20 rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 mix-blend-difference"
          style={{
            left: `${settings.focalPoint.x * 100}%`,
            top: `${settings.focalPoint.y * 100}%`,
          }}
        >
          <div className="absolute top-1/2 left-0 w-full h-px bg-white/40" />
          <div className="absolute left-1/2 top-0 h-full w-px bg-white/40" />
        </div>
      )}
    </div>
  );
};

export default RecursiveZoomer;
