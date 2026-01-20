
export interface ZoomSettings {
  speed: number;
  spawnInterval: number;
  rotationSpeed: number;
  smoothing: boolean;
  direction: 'in' | 'out';
  isPaused: boolean;
  hueShiftSpeed: number;
  hueShiftStrength: number;
  rotationDeviation: number;
  maxLayers: number;
  fadeTimeMs: number;
  aspectRatio: {
    width: number;
    height: number;
    label: string;
  };
  focalPoint: {
    x: number;
    y: number;
  };
}

export interface ZoomLayer {
  id: number;
  scale: number;
  opacity: number;
  rotation: number;
  spawnTime: number;
  imageIndex: number;
  rotationFactor: number;
  focalPoint: {
    x: number;
    y: number;
  };
}