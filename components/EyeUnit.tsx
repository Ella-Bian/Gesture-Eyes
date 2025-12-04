import React, { useEffect, useState } from 'react';
import { EyeState } from '../types';

interface EyeUnitProps {
  state: EyeState;
  mouseX: number;
  mouseY: number;
  isLeft: boolean;
}

export const EyeUnit: React.FC<EyeUnitProps> = ({ state, mouseX, mouseY, isLeft }) => {
  // Calculate pupil position based on mouse (only for Normal/Focus states)
  const [pupilPos, setPupilPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (state === EyeState.SLEEP) {
      setPupilPos({ x: 0, y: 0 });
      return;
    }

    // Limit the pupil movement radius
    const maxMove = 15;
    const x = Math.min(Math.max((mouseX / window.innerWidth - 0.5) * 60, -maxMove), maxMove);
    const y = Math.min(Math.max((mouseY / window.innerHeight - 0.5) * 60, -maxMove), maxMove);
    
    // Slight offset for binocular effect
    const offsetX = isLeft ? 2 : -2;

    // If cooldown, move eyes slowly down
    if (state === EyeState.COOLDOWN) {
      setPupilPos({ x: 0, y: 10 });
      return;
    }

    setPupilPos({ x: x + offsetX, y });
  }, [mouseX, mouseY, state, isLeft]);

  // Determine styles based on state
  const getPupilStyle = () => {
    switch (state) {
      case EyeState.FOCUS:
        return 'w-16 h-16 bg-black scale-125'; // Large pupil
      case EyeState.ALERT:
        return 'w-6 h-6 bg-black'; // Small sharp pupil
      case EyeState.SLEEP:
        return 'w-10 h-10 bg-black opacity-0'; // Hidden
      case EyeState.COOLDOWN:
        return 'w-10 h-10 bg-stone-800 opacity-80'; // Dim pupil
      case EyeState.NORMAL:
      default:
        return 'w-12 h-12 bg-black'; // Normal
    }
  };

  const getEyelidStyle = (isTop: boolean) => {
    const base = "absolute left-0 right-0 w-full bg-stone-200 z-10 transition-all duration-500 ease-in-out border-stone-300";
    
    if (state === EyeState.SLEEP) {
      return `${base} h-[55%] ${isTop ? 'top-0 border-b-2' : 'bottom-0 border-t-2'}`;
    }
    
    if (state === EyeState.COOLDOWN) {
      // Half closed / tired
      return `${base} h-[35%] ${isTop ? 'top-0' : 'bottom-0'}`;
    }

    if (state === EyeState.ALERT) {
      // Angry eyes squint
      return `${base} h-[25%] ${isTop ? 'top-0 rotate-12 scale-110' : 'bottom-0 -rotate-12 scale-110'}`;
    }

    if (state === EyeState.FOCUS) {
        // Wide open
        return `${base} h-[0%] ${isTop ? 'top-0' : 'bottom-0'}`;
    }

    // Normal
    return `${base} h-[10%] ${isTop ? 'top-0' : 'bottom-0'}`;
  };

  return (
    <div className="relative w-32 h-44 bg-stone-100 rounded-full overflow-hidden shadow-[inset_0_-10px_20px_rgba(0,0,0,0.2)] border-4 border-stone-300 flex items-center justify-center group">
      {/* Inner Shadow/Depth */}
      <div className="absolute inset-0 rounded-full shadow-[inset_0_5px_15px_rgba(0,0,0,0.1)] pointer-events-none z-20"></div>

      {/* Glossy Reflection */}
      <div className="absolute top-4 right-6 w-8 h-12 bg-white opacity-40 rounded-full rotate-12 z-20 blur-[2px]"></div>
      
      {/* Eyelids */}
      <div className={getEyelidStyle(true)}></div>
      <div className={getEyelidStyle(false)}></div>

      {/* Pupil Container (moves) */}
      <div 
        className="relative z-0 transition-transform duration-100 ease-linear flex items-center justify-center"
        style={{ transform: `translate(${pupilPos.x}px, ${pupilPos.y}px)` }}
      >
        {/* The Pupil Itself */}
        <div className={`rounded-full shadow-lg ${getPupilStyle()} transition-all duration-500`}>
          {/* Pupil Highlight */}
          <div className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full opacity-60"></div>
        </div>
      </div>
    </div>
  );
};