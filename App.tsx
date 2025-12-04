import React, { useState, useEffect, useRef } from 'react';
import { RobotFace } from './components/RobotFace';
import { analyzeGesture } from './services/geminiService';
import { EyeState } from './types';

const App: React.FC = () => {
  const [currentState, setCurrentState] = useState<EyeState>(EyeState.NORMAL);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Refs for accessing latest values inside the interval closure
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<EyeState>(currentState);

  // Sync ref with state
  useEffect(() => {
    stateRef.current = currentState;
  }, [currentState]);

  // Initialize Camera
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: 320, 
            height: 240,
            facingMode: 'user' 
          } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    };

    startCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Analysis Loop
  useEffect(() => {
    let timeoutId: number;
    let isMounted = true;

    const captureAndAnalyze = async () => {
      if (!isMounted) return;

      // 1. Quota Saver: Don't run if tab is not visible
      if (document.hidden) {
        // Check again in 2 seconds
        timeoutId = window.setTimeout(captureAndAnalyze, 2000);
        return;
      }

      // Base delay: 12 seconds (Very conservative 5 RPM to safely stay under free tier limits)
      let nextDelay = 12000; 

      if (!videoRef.current || !canvasRef.current) {
        timeoutId = window.setTimeout(captureAndAnalyze, 1000);
        return;
      }

      setIsProcessing(true);

      try {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
          // Low res for gesture recognition saves bandwidth and processing
          canvas.width = 128; 
          canvas.height = 96;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          const base64Data = canvas.toDataURL('image/jpeg', 0.6).split(',')[1];
          
          const result = await analyzeGesture(base64Data);
          
          if (isMounted) {
            // Map gesture to state
            switch (result.gesture) {
              case 'ROCK':
                setCurrentState(EyeState.FOCUS);
                break;
              case 'PAPER':
                setCurrentState(EyeState.SLEEP);
                break;
              case 'SCISSORS':
                setCurrentState(EyeState.ALERT);
                break;
              case 'NONE':
                // Only revert to normal if we aren't manually holding a state (optional logic)
                // For this MVP, we revert to normal if nothing is seen
                setCurrentState(EyeState.NORMAL);
                break;
            }
          }
        }
      } catch (error: any) {
        console.error("Analysis error:", error);
        
        // Robust Error Check for 429 / Resource Exhausted
        // Check both the error object properties and the stringified version
        const msg = error?.message || '';
        const errorStr = JSON.stringify(error);
        const isRateLimit = error.status === 429 || 
                            error.code === 429 || 
                            msg.includes('429') || 
                            msg.includes('RESOURCE_EXHAUSTED') ||
                            errorStr.includes('429') || 
                            errorStr.includes('RESOURCE_EXHAUSTED');

        if (isRateLimit) {
          console.warn("Rate limit hit. Entering cooldown.");
          if (isMounted) setCurrentState(EyeState.COOLDOWN);
          // Wait 60s to clear the sliding window of rate limits
          nextDelay = 60000; 
        } else {
            // For other errors, wait a bit longer than normal just in case
            nextDelay = 15000;
        }
      } finally {
        if (isMounted) {
          setIsProcessing(false);
          timeoutId = window.setTimeout(captureAndAnalyze, nextDelay);
        }
      }
    };

    // Initial start delay
    timeoutId = window.setTimeout(captureAndAnalyze, 2000);

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-stone-800 to-stone-900 relative">
      <video ref={videoRef} autoPlay playsInline muted className="hidden" />
      <canvas ref={canvasRef} className="hidden" />

      <main className="z-10">
        <RobotFace state={currentState} processing={isProcessing} />
      </main>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-stone-700/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-black/40 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
};

export default App;