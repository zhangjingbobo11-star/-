import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface HandTrackerProps {
  onHandUpdate: (data: { isOpen: boolean; x: number; y: number; detected: boolean }) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onHandUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [debugStatus, setDebugStatus] = useState<string>("Initializing...");
  const lastVideoTimeRef = useRef(-1);
  const requestRef = useRef<number>();
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  
  // Debounce state to prevent flickering
  const gestureHistory = useRef<boolean[]>([]); 
  const HISTORY_LENGTH = 5;

  useEffect(() => {
    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: 320, 
            height: 240, 
            facingMode: 'user' 
          } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener('loadeddata', () => {
             setLoaded(true);
             setDebugStatus("Tracking Active");
             predict();
          });
        }
      } catch (err) {
        console.error("Error initializing hand tracker:", err);
        setDebugStatus("Camera Error");
      }
    };
    init();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Algorithm: Check if finger is extended or curled
  // Extended if Tip distance to Wrist > PIP distance to Wrist
  const isFingerExtended = (landmarks: any[], tipIdx: number, pipIdx: number, wrist: any) => {
    const tip = landmarks[tipIdx];
    const pip = landmarks[pipIdx];
    const dTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
    const dPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
    return dTip > dPip;
  };

  const predict = () => {
    if (landmarkerRef.current && videoRef.current && videoRef.current.readyState >= 2) {
      const startTimeMs = performance.now();
      if (videoRef.current.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = videoRef.current.currentTime;
        const result = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

        if (result.landmarks && result.landmarks.length > 0) {
          const landmarks = result.landmarks[0];
          const wrist = landmarks[0];
          
          // 1. Calculate Position (Center of Palm approx)
          const middleMcp = landmarks[9];
          const centerX = (wrist.x + middleMcp.x) / 2;
          const centerY = (wrist.y + middleMcp.y) / 2;
          
          // Map 0..1 to -1..1. 
          // MediaPipe X increases Left->Right on the video frame.
          // Video is mirrored via CSS, so visual Left is X=1.
          // Logic: Moving hand to User's Right -> Camera sees object on Left (small X).
          // We want Right movement to be +X.
          // So (0.5 - x) * 2 gives: Small X (0) -> +1. Large X (1) -> -1.
          // Let's tune this:
          // X: 0 (Left of frame) -> User moved Right -> Output +1
          // X: 1 (Right of frame) -> User moved Left -> Output -1
          const normX = (0.5 - centerX) * 2.5; // Multiplier to increase sensitivity
          const normY = (centerY - 0.5) * 2;   // Inverted Y usually in 3D

          // 2. Robust Open/Close Detection
          // Check extension of 4 fingers (Index, Middle, Ring, Pinky)
          let extendedCount = 0;
          if (isFingerExtended(landmarks, 8, 6, wrist)) extendedCount++; // Index
          if (isFingerExtended(landmarks, 12, 10, wrist)) extendedCount++; // Middle
          if (isFingerExtended(landmarks, 16, 14, wrist)) extendedCount++; // Ring
          if (isFingerExtended(landmarks, 20, 18, wrist)) extendedCount++; // Pinky
          
          // Thumb logic (optional, simpler to ignore for basic open/fist)
          // if (isFingerExtended(landmarks, 4, 2, wrist)) extendedCount++;

          const isCurrentlyOpen = extendedCount >= 3; // 3 or more fingers open = OPEN
          
          // Debounce / Smoothing
          gestureHistory.current.push(isCurrentlyOpen);
          if (gestureHistory.current.length > HISTORY_LENGTH) {
            gestureHistory.current.shift();
          }

          // Only switch if all recent frames agree (or majority)
          const openCount = gestureHistory.current.filter(Boolean).length;
          const isStableOpen = openCount > (HISTORY_LENGTH / 2);

          setDebugStatus(isStableOpen ? "OPEN (Unleash)" : "CLOSED (Tree)");

          onHandUpdate({
            isOpen: isStableOpen,
            x: normX,
            y: normY,
            detected: true
          });
        } else {
          setDebugStatus("No Hand");
          onHandUpdate({ isOpen: true, x: 0, y: 0, detected: false });
        }
      }
    }
    requestRef.current = requestAnimationFrame(predict);
  };

  return (
    <div className="absolute bottom-4 right-4 z-50 group">
      <div className="relative overflow-hidden rounded-lg border border-cyan-500/30 bg-black/50 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-cyan-400">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-40 h-32 object-cover transform scale-x-[-1] opacity-60 group-hover:opacity-100 transition-opacity"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1 text-center">
          <p className={`text-xs font-mono font-bold ${debugStatus.includes("OPEN") ? 'text-cyan-400' : debugStatus.includes("CLOSED") ? 'text-green-400' : 'text-gray-400'}`}>
            {loaded ? debugStatus : "Loading Model..."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default HandTracker;