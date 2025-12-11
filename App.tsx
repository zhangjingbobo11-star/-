import React, { useState, useEffect } from 'react';
import Scene from './components/Scene';
import HandTracker from './components/HandTracker';

const App: React.FC = () => {
  const [shapeIndex, setShapeIndex] = useState(0);
  const [isTreeMode, setIsTreeMode] = useState(false);
  const [handPosition, setHandPosition] = useState({ x: 0, y: 0, detected: false });
  const [showInstructions, setShowInstructions] = useState(true);

  // Cycle shapes automatically if Unleashed (Hand Open)
  useEffect(() => {
    let interval: any;
    
    if (!isTreeMode) {
      interval = setInterval(() => {
        setShapeIndex((prev) => (prev + 1) % 3);
      }, 4000); // Change shape every 4 seconds in unleash mode
    }

    return () => clearInterval(interval);
  }, [isTreeMode]);

  const handleHandUpdate = (data: { isOpen: boolean; x: number; y: number; detected: boolean }) => {
    setHandPosition({ x: data.x, y: data.y, detected: data.detected });

    if (data.detected) {
      if (!data.isOpen) {
        setIsTreeMode(true);
      } else {
        setIsTreeMode(false);
      }
    }
    
    if (data.detected && showInstructions) {
      setShowInstructions(false);
    }
  };

  return (
    <div className="w-full h-full relative font-sans text-white">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Scene 
          shapeIndex={shapeIndex} 
          isTreeMode={isTreeMode} 
          handPosition={handPosition}
        />
      </div>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 p-8 z-10 pointer-events-none select-none">
        <h1 className="text-4xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-2 drop-shadow-lg">
          AETHER MORPH
        </h1>
        <div className="flex items-center space-x-3">
          <div className={`w-2 h-2 rounded-full ${handPosition.detected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
          <p className="text-sm text-cyan-200/80 tracking-widest uppercase font-mono">
            {handPosition.detected 
              ? (isTreeMode ? "STATUS: CRYSTALLIZED (TREE)" : "STATUS: UNLEASHED (FLOW)")
              : "STATUS: WAITING FOR USER..."}
          </p>
        </div>
      </div>

      {/* Instructions */}
      <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 text-center transition-opacity duration-1000 ${showInstructions ? 'opacity-100' : 'opacity-0'} pointer-events-none`}>
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-2xl">
          <p className="text-cyan-400 text-sm tracking-wide font-medium">
            👋 Raise hand to activate
          </p>
          <div className="flex gap-4 mt-2 text-xs text-gray-300">
             <span>🖐️ Open Hand: Unleash Shapes</span>
             <span>✊ Closed Fist: Form Tree</span>
          </div>
        </div>
      </div>

      {/* Hand Tracker Logic (Visible Preview) */}
      <HandTracker onHandUpdate={handleHandUpdate} />
    </div>
  );
};

export default App;