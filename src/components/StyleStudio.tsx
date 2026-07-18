import React from 'react';
import { 
  Compass, Eye, Layers, Lightbulb, Palette, 
  Sparkles, RefreshCw, Layers2, Maximize2 
} from 'lucide-react';
import { 
  StyleType, MaterialType, LightingType, PerspectiveType 
} from '../types';
import GlassPanel from './GlassPanel';

interface StyleStudioProps {
  style: StyleType;
  material: MaterialType;
  lighting: LightingType;
  perspective: PerspectiveType;
  onChangeStyle: (s: StyleType) => void;
  onChangeMaterial: (m: MaterialType) => void;
  onChangeLighting: (l: LightingType) => void;
  onChangePerspective: (p: PerspectiveType) => void;
  onTriggerEvolve: () => void;
  loading: boolean;
}

const STYLES: StyleType[] = [
  'Minimalist', 'Industrial', 'Scandinavian', 'Japanese', 
  'Futuristic', 'Biophilic', 'Luxury', 'Retro', 'Cyberpunk', 'Organic'
];

const MATERIALS: MaterialType[] = [
  'Glass', 'Concrete', 'Wood', 'Steel', 'Stone', 
  'Fabric', 'Marble', 'Copper', 'Titanium'
];

const LIGHTINGS: LightingType[] = [
  'Golden Hour', 'Morning', 'Night', 'Cloudy', 
  'Studio', 'Natural', 'Warm', 'Cool'
];

const PERSPECTIVES: PerspectiveType[] = [
  'Front', 'Side', 'Top', 'Interior', 'Exterior', 
  'Street View', 'Bird\'s-eye View'
];

export default function StyleStudio({
  style,
  material,
  lighting,
  perspective,
  onChangeStyle,
  onChangeMaterial,
  onChangeLighting,
  onChangePerspective,
  onTriggerEvolve,
  loading
}: StyleStudioProps) {
  return (
    <div className="space-y-5" id="design_controls">
      {/* 1. Style Explorer */}
      <div>
        <label className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 uppercase tracking-widest mb-2.5">
          <Compass className="w-3.5 h-3.5 text-zinc-500" />
          Style Explorer
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {STYLES.map((st) => (
            <button
              key={st}
              onClick={() => onChangeStyle(st)}
              className={`px-3 py-2 rounded-xl text-xs font-display text-left border transition-all duration-200 ${
                style === st
                  ? 'bg-white/10 text-white border-white/20 shadow-lg shadow-white/5 font-semibold'
                  : 'bg-white/[0.01] text-zinc-400 border-white/5 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Materials Library */}
      <div>
        <label className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 uppercase tracking-widest mb-2.5">
          <Layers className="w-3.5 h-3.5 text-zinc-500" />
          Materials Library
        </label>
        <div className="flex flex-wrap gap-1.5">
          {MATERIALS.map((mat) => (
            <button
              key={mat}
              onClick={() => onChangeMaterial(mat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-sans border transition-all duration-200 ${
                material === mat
                  ? 'bg-white/10 text-white border-white/25 font-medium'
                  : 'bg-white/[0.01] text-zinc-400 border-white/5 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              {mat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Lighting Studio */}
      <div>
        <label className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 uppercase tracking-widest mb-2.5">
          <Lightbulb className="w-3.5 h-3.5 text-zinc-500" />
          Lighting Studio
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {LIGHTINGS.map((lt) => (
            <button
              key={lt}
              onClick={() => onChangeLighting(lt)}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-sans text-center border truncate transition-all duration-200 ${
                lighting === lt
                  ? 'bg-white/10 text-white border-white/20 font-medium'
                  : 'bg-white/[0.01] text-zinc-400 border-white/5 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              {lt}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Perspective Viewer */}
      <div>
        <label className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 uppercase tracking-widest mb-2.5">
          <Eye className="w-3.5 h-3.5 text-zinc-500" />
          Perspective Viewer
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {PERSPECTIVES.map((pt) => (
            <button
              key={pt}
              onClick={() => onChangePerspective(pt)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-sans text-left border truncate transition-all duration-200 ${
                perspective === pt
                  ? 'bg-white/10 text-white border-white/20 font-medium'
                  : 'bg-white/[0.01] text-zinc-400 border-white/5 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              {pt}
            </button>
          ))}
        </div>
      </div>

      {/* Evolve Vision Button */}
      <div className="pt-3 border-t border-white/5">
        <button
          onClick={onTriggerEvolve}
          disabled={loading}
          className="relative w-full overflow-hidden group py-3 px-4 rounded-xl bg-white text-black font-display font-medium text-xs tracking-wider flex items-center justify-center gap-2 shadow-xl hover:shadow-white/10 hover:scale-[1.01] transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-zinc-800" />
              <span>Evolving Concept...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-zinc-900" />
              <span>EVOLVE IMAGINATION</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
