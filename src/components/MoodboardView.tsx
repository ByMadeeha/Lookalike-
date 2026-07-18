import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Palette, Grid, Sparkles, Feather, Maximize2, 
  Lightbulb, CaseSensitive, Layers, ArrowUpRight, Copy, Check
} from 'lucide-react';
import { MoodboardData } from '../types';
import GlassPanel from './GlassPanel';

interface MoodboardViewProps {
  moodboard: MoodboardData | null;
  conceptImageUrl?: string;
}

export default function MoodboardView({
  moodboard,
  conceptImageUrl
}: MoodboardViewProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!moodboard) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-white/[0.01] border border-white/5">
        <Palette className="w-10 h-10 text-zinc-600 mb-3 stroke-[1.2]" />
        <p className="font-display font-medium text-zinc-300">No Moodboard Generated Yet</p>
        <p className="text-zinc-500 text-xs mt-1 max-w-sm">
          Once you materialize a design concept, we'll automatically generate a physical moodboard of extracted elements.
        </p>
      </div>
    );
  }

  const handleCopyColor = (hex: string, index: number) => {
    navigator.clipboard.writeText(hex);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-6" id="moodboard_section">
      {/* Header telemetry */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-zinc-400" />
          <span className="font-display font-medium text-sm text-zinc-200">Automatically Extracted Design Spec</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-500">
          <span>ATMOSPHERE:</span>
          <span className="text-white px-2 py-0.5 rounded bg-white/5 uppercase tracking-wide">
            {moodboard.vibe || 'Premium Minimal'}
          </span>
        </div>
      </div>

      {/* Moodboard Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Color Palette (md:col-span-8) */}
        <div className="md:col-span-8 space-y-4">
          <GlassPanel className="p-4" animate={false}>
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-zinc-400" />
                <span className="font-display font-medium text-xs text-zinc-300">Bespoke Color Swatches</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-500">CLICK TO COPY HEX</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {moodboard.colors.map((color, index) => (
                <div 
                  key={index}
                  onClick={() => handleCopyColor(color.hex, index)}
                  className="group relative cursor-pointer flex flex-col gap-2 rounded-xl overflow-hidden bg-white/[0.02] border border-white/5 p-2 hover:border-white/20 transition-all"
                >
                  {/* Swatch color bubble */}
                  <div 
                    className="aspect-square w-full rounded-lg shadow-inner relative overflow-hidden"
                    style={{ backgroundColor: color.hex }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/10" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 backdrop-blur-[2px]">
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4 text-white" />
                      ) : (
                        <Copy className="w-4 h-4 text-white" />
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-medium text-zinc-300 truncate tracking-wide">
                      {color.name}
                    </span>
                    <span className="text-[9px] font-mono text-zinc-500">
                      {color.hex.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlassPanel>

          {/* Textures and Materials in dual columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Tactile Textures */}
            <GlassPanel className="p-4" animate={false}>
              <div className="flex items-center gap-2 mb-3">
                <Feather className="w-4 h-4 text-zinc-400" />
                <span className="font-display font-medium text-xs text-zinc-300">Tactile Textures</span>
              </div>
              <div className="space-y-2">
                {moodboard.textures.map((text, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.02] border border-white/5 text-xs text-zinc-300 font-sans">
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </GlassPanel>

            {/* Materials and Finishes */}
            <GlassPanel className="p-4" animate={false}>
              <div className="flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-zinc-400" />
                <span className="font-display font-medium text-xs text-zinc-300">Structural Materials</span>
              </div>
              <div className="space-y-2">
                {moodboard.materials.map((mat, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.02] border border-white/5 text-xs text-zinc-300 font-sans">
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                    <span>{mat}</span>
                  </div>
                ))}
              </div>
            </GlassPanel>
          </div>
        </div>

        {/* Reference Image + Lighting Spec (md:col-span-4) */}
        <div className="md:col-span-4 space-y-4 flex flex-col justify-between">
          {/* Reference Image */}
          {conceptImageUrl && (
            <GlassPanel className="p-2 flex-1 flex flex-col overflow-hidden justify-between" animate={false}>
              <div className="relative aspect-video sm:aspect-square md:aspect-auto flex-1 rounded-xl overflow-hidden border border-white/5">
                <img 
                  src={conceptImageUrl} 
                  alt="Visual Anchor" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 text-[9px] font-mono tracking-wider bg-black/60 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded uppercase">
                  VISUAL ANCHOR
                </span>
              </div>
            </GlassPanel>
          )}

          {/* Lighting and Vibe */}
          <GlassPanel className="p-4" animate={false}>
            <div className="flex items-center gap-2 mb-2.5">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span className="font-display font-medium text-xs text-zinc-300">Lighting Studio Spec</span>
            </div>
            <p className="text-xs text-zinc-400 font-sans leading-relaxed bg-white/[0.01] p-3 rounded-lg border border-white/5">
              {moodboard.lighting}
            </p>
          </GlassPanel>
        </div>
      </div>

      {/* Typography & Furnishings Bottom Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Curated Typography */}
        <GlassPanel className="p-4" animate={false}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CaseSensitive className="w-4 h-4 text-zinc-400" />
              <span className="font-display font-medium text-xs text-zinc-300">Typography Pairings</span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500">EDITORIAL COHESION</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-white/[0.01] border border-white/5 flex flex-col justify-center">
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">DISPLAY</span>
              <span className="text-lg font-display font-semibold tracking-tight text-white">
                {moodboard.fonts[0] || 'Space Grotesk'}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.01] border border-white/5 flex flex-col justify-center">
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">BODY & TEXT</span>
              <span className="text-lg font-sans font-medium text-zinc-200">
                {moodboard.fonts[1] || 'Inter Tight'}
              </span>
            </div>
          </div>
        </GlassPanel>

        {/* Spatial Objects */}
        <GlassPanel className="p-4" animate={false}>
          <div className="flex items-center gap-2 mb-3">
            <Grid className="w-4 h-4 text-zinc-400" />
            <span className="font-display font-medium text-xs text-zinc-300">Designer Furniture & Objects</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {moodboard.objects.map((obj, i) => (
              <span key={i} className="text-xs font-sans px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/5 transition-all">
                {obj}
              </span>
            ))}
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
