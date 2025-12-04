import React, { useState, useEffect } from 'react';
import { EyeUnit } from './EyeUnit';
import { EyeState } from '../types';

interface RobotFaceProps {
  state: EyeState;
  processing: boolean;
}

export const RobotFace: React.FC<RobotFaceProps> = ({ state, processing }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const getStatusText = () => {
    if (state === EyeState.COOLDOWN) return "TIRED (API LIMIT - RESTING 60s)";
    return state;
  };

  const getStatusColor = () => {
    if (state === EyeState.COOLDOWN) return "text-orange-400 animate-pulse";
    if (state === EyeState.ALERT) return "text-red-500";
    if (state === EyeState.FOCUS) return "text-blue-400";
    if (state === EyeState.SLEEP) return "text-stone-500";
    return "text-white";
  };

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Head Housing */}
      <div className="relative bg-stone-200 p-8 pt-10 pb-10 rounded-[4rem] shadow-2xl flex gap-4 items-center border-b-8 border-r-8 border-stone-300 transition-all-smooth transform hover:scale-105">
        
        {/* Processing Indicator Light */}
        <div className={`absolute top-4 bg-red-500 w-2 h-2 rounded-full transition-opacity duration-300 shadow-[0_0_10px_red] ${processing ? 'opacity-100 animate-pulse' : 'opacity-20'}`}></div>

        <EyeUnit state={state} mouseX={mousePos.x} mouseY={mousePos.y} isLeft={true} />
        
        {/* Bridge between eyes */}
        <div className="w-4 h-24 bg-stone-300 rounded-full shadow-inner opacity-80"></div>
        
        <EyeUnit state={state} mouseX={mousePos.x} mouseY={mousePos.y} isLeft={false} />
      </div>

      {/* Neck Joint (Visual only) */}
      <div className="w-16 h-24 bg-stone-400 mt-[-20px] rounded-b-lg -z-10 shadow-inner flex flex-col gap-2 items-center pt-6">
          <div className="w-full h-1 bg-stone-500/30"></div>
          <div className="w-full h-1 bg-stone-500/30"></div>
          <div className="w-full h-1 bg-stone-500/30"></div>
      </div>

      {/* State Text Label */}
      <div className="mt-12 text-stone-400 font-mono text-sm tracking-widest uppercase transition-all duration-500 text-center">
        Status: <span className={`font-bold ${getStatusColor()}`}>{getStatusText()}</span>
      </div>
      
      <div className="mt-2 text-stone-500 text-xs text-center max-w-md">
        Instructions:<br/>
        Show <strong className="text-stone-300">ROCK</strong> to Inspect<br/>
        Show <strong className="text-stone-300">PAPER</strong> to Sleep<br/>
        Show <strong className="text-stone-300">SCISSORS</strong> to Alert<br/>
        <span className="opacity-50 mt-1 block">(Checks every ~12s to save energy)</span>
      </div>
    </div>
  );
};