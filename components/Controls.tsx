
import React from 'react';
import { ZoomSettings } from '../types';

interface ControlsProps {
  settings: ZoomSettings;
  onSettingsChange: (settings: ZoomSettings) => void;
  onHoverInfo: (info: string) => void;
}

const RATIOS = [
  { width: 9, height: 16, label: "9:16" },
  { width: 3, height: 4, label: "3:4" },
  { width: 1, height: 1, label: "1:1" },
  { width: 16, height: 9, label: "16:9" }
];

const Controls: React.FC<ControlsProps> = ({ settings, onSettingsChange, onHoverInfo }) => {
  const handleChange = (key: keyof ZoomSettings, value: any) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <div className="flex flex-col gap-8 pb-4">
      {/* Transport */}
      <div className="space-y-4">
        <button
          onMouseEnter={() => onHoverInfo("Start or pause the infinite zoom cycle.")}
          onMouseLeave={() => onHoverInfo("Ready.")}
          onClick={() => handleChange('isPaused', !settings.isPaused)}
          className={`w-full py-2 text-[10px] font-bold uppercase tracking-[0.2em] border transition-all ${
            settings.isPaused 
            ? 'bg-transparent border-[#27272a] text-[#52525b]' 
            : 'bg-white border-white text-black'
          }`}
        >
          {settings.isPaused ? 'Resume' : 'Pause'}
        </button>
        <div className="flex gap-2">
          {(['in', 'out'] as const).map((dir) => (
            <button
              key={dir}
              onMouseEnter={() => onHoverInfo(`Switch zoom direction to move ${dir === 'in' ? 'inward' : 'outward'}.`)}
              onMouseLeave={() => onHoverInfo("Ready.")}
              onClick={() => handleChange('direction', dir)}
              className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-widest border transition-all ${
                settings.direction === dir 
                ? 'border-white text-white' 
                : 'border-[#27272a] text-[#52525b]'
              }`}
            >
              {dir}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {/* Focal Point Reset */}
        <div className="space-y-2">
          <label className="text-[9px] font-bold text-[#3f3f46] uppercase tracking-[0.2em]">Focal Point</label>
          <button
            onMouseEnter={() => onHoverInfo("Reset the zoom center back to the middle.")}
            onMouseLeave={() => onHoverInfo("Ready.")}
            onClick={() => handleChange('focalPoint', { x: 0.5, y: 0.5 })}
            className="w-full py-1 text-[8px] font-bold uppercase border border-[#18181b] text-[#3f3f46] hover:border-[#27272a] transition-all"
          >
            Reset Center
          </button>
        </div>

        {/* Aspect Ratio */}
        <div 
          className="space-y-2"
          onMouseEnter={() => onHoverInfo("Change the aspect ratio of the preview window.")}
          onMouseLeave={() => onHoverInfo("Ready.")}
        >
          <label className="text-[9px] font-bold text-[#3f3f46] uppercase tracking-[0.2em]">Aspect Ratio</label>
          <div className="grid grid-cols-4 gap-1">
            {RATIOS.map((ratio) => (
              <button
                key={ratio.label}
                onClick={() => handleChange('aspectRatio', ratio)}
                className={`py-1 text-[8px] font-bold uppercase border transition-all ${
                  settings.aspectRatio.label === ratio.label
                  ? 'bg-[#27272a] border-[#3f3f46] text-white'
                  : 'border-[#18181b] text-[#3f3f46] hover:border-[#27272a]'
                }`}
              >
                {ratio.label}
              </button>
            ))}
          </div>
        </div>

        {/* Speed */}
        <div 
          className="space-y-2"
          onMouseEnter={() => onHoverInfo("Adjust how fast the images grow or shrink.")}
          onMouseLeave={() => onHoverInfo("Ready.")}
        >
          <div className="flex justify-between items-center text-[9px] uppercase tracking-widest text-[#52525b] font-bold">
            <span>Speed</span>
            <span className="text-white">{(settings.speed - 1).toFixed(4)}x</span>
          </div>
          <input
            type="range"
            min="1.0001"
            max="1.02"
            step="0.0001"
            value={settings.speed}
            onChange={(e) => handleChange('speed', parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Interval */}
        <div 
          className="space-y-2"
          onMouseEnter={() => onHoverInfo("Control how frequently new image layers are spawned.")}
          onMouseLeave={() => onHoverInfo("Ready.")}
        >
          <div className="flex justify-between items-center text-[9px] uppercase tracking-widest text-[#52525b] font-bold">
            <span>Interval</span>
            <span className="text-white">{settings.spawnInterval}ms</span>
          </div>
          <input
            type="range"
            min="100"
            max="4000"
            step="50"
            value={settings.spawnInterval}
            onChange={(e) => handleChange('spawnInterval', parseInt(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Max Layers */}
        <div 
          className="space-y-2"
          onMouseEnter={() => onHoverInfo("Manually set the maximum number of active layers on screen.")}
          onMouseLeave={() => onHoverInfo("Ready.")}
        >
          <div className="flex justify-between items-center text-[9px] uppercase tracking-widest text-[#52525b] font-bold">
            <span>Max Layers</span>
            <span className="text-white">{settings.maxLayers}</span>
          </div>
          <input
            type="range"
            min="1"
            max="200"
            step="1"
            value={settings.maxLayers}
            onChange={(e) => handleChange('maxLayers', parseInt(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Fade Time */}
        <div 
          className="space-y-2"
          onMouseEnter={() => onHoverInfo("The time in milliseconds for a new layer to reach 100% opacity.")}
          onMouseLeave={() => onHoverInfo("Ready.")}
        >
          <div className="flex justify-between items-center text-[9px] uppercase tracking-widest text-[#52525b] font-bold">
            <span>Fade Time</span>
            <span className="text-white">{settings.fadeTimeMs}ms</span>
          </div>
          <input
            type="range"
            min="0"
            max="15000"
            step="100"
            value={settings.fadeTimeMs}
            onChange={(e) => handleChange('fadeTimeMs', parseInt(e.target.value))}
            className="w-full"
          />
          {settings.fadeTimeMs > 1000 && (
            <p className="text-[8px] text-[#3f3f46] text-right">
              ({(settings.fadeTimeMs / 1000).toFixed(1)} seconds)
            </p>
          )}
        </div>

        {/* Rotation */}
        <div 
          className="space-y-2"
          onMouseEnter={() => onHoverInfo("Set the base spinning speed of the layers.")}
          onMouseLeave={() => onHoverInfo("Ready.")}
        >
          <div className="flex justify-between items-center text-[9px] uppercase tracking-widest text-[#52525b] font-bold">
            <span>Rotation</span>
            <span className="text-white">{settings.rotationSpeed.toFixed(2)}°</span>
          </div>
          <input
            type="range"
            min="-5"
            max="5"
            step="0.05"
            value={settings.rotationSpeed}
            onChange={(e) => handleChange('rotationSpeed', parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Randomness */}
        <div 
          className="space-y-2"
          onMouseEnter={() => onHoverInfo("Add slight random rotation offsets to each layer for a chaotic feel.")}
          onMouseLeave={() => onHoverInfo("Ready.")}
        >
          <div className="flex justify-between items-center text-[9px] uppercase tracking-widest text-[#52525b] font-bold">
            <span>Randomness</span>
            <span className="text-white">{(settings.rotationDeviation * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="2"
            step="0.05"
            value={settings.rotationDeviation}
            onChange={(e) => handleChange('rotationDeviation', parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        <div className="pt-6 border-t border-[#1f1f1f] space-y-6">
          {/* Color Shift */}
          <div 
            className="space-y-2"
            onMouseEnter={() => onHoverInfo("Speed of the rainbow hue shifting effect.")}
            onMouseLeave={() => onHoverInfo("Ready.")}
          >
            <div className="flex justify-between items-center text-[9px] uppercase tracking-widest text-[#52525b] font-bold">
              <span>Color Shift</span>
              <span className="text-white">{settings.hueShiftSpeed.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={settings.hueShiftSpeed}
              onChange={(e) => handleChange('hueShiftSpeed', parseFloat(e.target.value))}
              className="w-full"
            />
          </div>

          <div 
            className="space-y-2"
            onMouseEnter={() => onHoverInfo("Intensity of the color cycling effect.")}
            onMouseLeave={() => onHoverInfo("Ready.")}
          >
            <div className="flex justify-between items-center text-[9px] uppercase tracking-widest text-[#52525b] font-bold">
              <span>Intensity</span>
              <span className="text-white">{(settings.hueShiftStrength * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={settings.hueShiftStrength}
              onChange={(e) => handleChange('hueShiftStrength', parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Controls;