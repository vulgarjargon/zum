
import React, { useState } from 'react';
import RecursiveZoomer from './components/RecursiveZoomer';
import Controls from './components/Controls';
import { ZoomSettings } from './types';

const App: React.FC = () => {
  const [images, setImages] = useState<string[]>([]);
  const [hoverInfo, setHoverInfo] = useState<string>("Ready.");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [settings, setSettings] = useState<ZoomSettings>({
    speed: 1.005,
    spawnInterval: 1200,
    rotationSpeed: 0.1,
    smoothing: true,
    direction: 'in',
    isPaused: false,
    hueShiftSpeed: 0,
    hueShiftStrength: 0,
    rotationDeviation: 0.3,
    maxLayers: 40,
    fadeTimeMs: 1000,
    aspectRatio: { width: 9, height: 16, label: "9:16 Vertical" },
    focalPoint: { x: 0.5, y: 0.5 }
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages: string[] = [];
      // Fix: Cast Array.from(files) to File[] to ensure the type is not 'unknown' during iteration
      const fileList = Array.from(files) as File[];
      let processed = 0;

      fileList.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          newImages.push(event.target?.result as string);
          processed++;
          if (processed === fileList.length) {
            setImages(prev => [...prev, ...newImages]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen flex bg-[#0a0a0a] text-[#a1a1aa] overflow-hidden font-sans relative">
      {/* Sliding Sidebar */}
      <div 
        className={`fixed md:relative h-full w-72 flex flex-col bg-[#121212] border-r border-[#1f1f1f] z-40 transition-all duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:-ml-72'
        }`}
      >
        {/* Branding & Close Button */}
        <div className="p-6 pt-8 pb-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold tracking-tighter text-white uppercase">
              ZUM
            </h1>
            <div className="h-px w-8 bg-[#3f3f46] mt-2"></div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="text-[#3f3f46] hover:text-white transition-colors p-1"
            title="Close Menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {/* Upload Section */}
        <div className="px-6 py-4 flex flex-col gap-4">
          <div 
            className="relative" 
            onMouseEnter={() => setHoverInfo("Import images to start the recursive loop.")}
            onMouseLeave={() => setHoverInfo("Ready.")}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="w-full block py-2 border border-[#27272a] bg-transparent hover:bg-[#18181b] hover:border-[#3f3f46] transition-all text-[10px] font-medium uppercase tracking-widest text-[#71717a] cursor-pointer text-center"
            >
              Upload Images
            </label>
          </div>

          {images.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <span className="text-[9px] text-[#52525b] uppercase font-bold">{images.length} Loaded</span>
                <button 
                  onClick={() => setImages([])}
                  className="text-[9px] text-[#52525b] hover:text-white uppercase transition-colors"
                  onMouseEnter={() => setHoverInfo("Clear the image queue.")}
                  onMouseLeave={() => setHoverInfo("Ready.")}
                >
                  Clear All
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1 max-h-32 overflow-y-auto pr-1 custom-scrollbar">
                {images.map((img, idx) => (
                  <div key={idx} className="relative aspect-square group bg-[#0a0a0a] border border-[#1f1f1f] overflow-hidden">
                    <img src={img} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="" />
                    <button
                      onClick={() => removeImage(idx)}
                      className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Remove Image"
                      onMouseEnter={() => setHoverInfo("Remove this specific image from the loop.")}
                      onMouseLeave={() => setHoverInfo("Ready.")}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Controls Scroll Area */}
        <div className="flex-1 px-6 py-4 overflow-y-auto border-t border-[#1f1f1f] custom-scrollbar">
          <Controls settings={settings} onSettingsChange={setSettings} onHoverInfo={setHoverInfo} />
        </div>

        {/* Dynamic Status / Tooltip Bar */}
        <div className="p-6 bg-[#0c0c0c] border-t border-[#1f1f1f] min-h-[100px] flex flex-col justify-center">
          <span className="text-[8px] text-[#3f3f46] uppercase tracking-[0.2em] font-bold mb-1">Status</span>
          <p className="text-[10px] text-[#71717a] leading-relaxed uppercase tracking-wide">
            {hoverInfo}
          </p>
        </div>
      </div>

      {/* Main Preview Container */}
      <main className="flex-1 relative flex items-center justify-center bg-[#080808] transition-all duration-300">
        {/* Persistent Toggle Button for Sidebar when closed */}
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="absolute left-6 top-6 z-30 p-3 bg-[#121212] border border-[#1f1f1f] text-[#52525b] hover:text-white transition-all uppercase text-[10px] tracking-widest flex items-center gap-2 group shadow-xl"
            onMouseEnter={() => setHoverInfo("Open the controls menu.")}
            onMouseLeave={() => setHoverInfo("Ready.")}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            Menu
          </button>
        )}

        {images.length > 0 ? (
          <div 
            className="relative shadow-2xl transition-all duration-700 bg-black overflow-hidden ring-1 ring-[#1f1f1f]"
            style={{
              width: `min(90%, (calc(100vh - 4rem) * ${settings.aspectRatio.width} / ${settings.aspectRatio.height}))`,
              aspectRatio: `${settings.aspectRatio.width} / ${settings.aspectRatio.height}`
            }}
          >
            <RecursiveZoomer imageSrcs={images} settings={settings} onSettingsChange={setSettings} onHoverInfo={setHoverInfo} />
          </div>
        ) : (
          <div className="text-center">
            <span className="text-[10px] uppercase tracking-[1em] font-bold text-[#1f1f1f] animate-pulse">Awaiting Input</span>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
