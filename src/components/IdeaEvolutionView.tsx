import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  History, ArrowRight, CornerDownRight, RotateCcw, 
  Sparkles, Check, ArrowLeftRight 
} from 'lucide-react';
import { Concept } from '../types';
import GlassPanel from './GlassPanel';

interface IdeaEvolutionViewProps {
  concepts: Concept[];
  activeConceptId: string | null;
  onSelectConcept: (id: string) => void;
}

export default function IdeaEvolutionView({
  concepts,
  activeConceptId,
  onSelectConcept
}: IdeaEvolutionViewProps) {
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<{ id1: string | null; id2: string | null }>({
    id1: null,
    id2: null
  });

  const sortedConcepts = [...concepts].sort((a, b) => a.version - b.version);

  const handleToggleCompare = (id: string) => {
    if (!compareIds.id1) {
      setCompareIds({ ...compareIds, id1: id });
    } else if (!compareIds.id2) {
      if (compareIds.id1 === id) {
        setCompareIds({ id1: null, id2: null });
      } else {
        setCompareIds({ ...compareIds, id2: id });
      }
    } else {
      if (compareIds.id1 === id) {
        setCompareIds({ id1: compareIds.id2, id2: null });
      } else if (compareIds.id2 === id) {
        setCompareIds({ id1: compareIds.id1, id2: null });
      } else {
        setCompareIds({ id1: id, id2: null });
      }
    }
  };

  const getConceptById = (id: string | null) => {
    return concepts.find(c => c.id === id);
  };

  const c1 = getConceptById(compareIds.id1);
  const c2 = getConceptById(compareIds.id2);

  return (
    <div className="space-y-6" id="evolution_history">
      {/* Header and Compare toggle */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-zinc-400" />
          <span className="font-display font-medium text-sm text-zinc-200">Idea Evolution Tracker</span>
        </div>
        
        <button
          onClick={() => {
            setCompareMode(!compareMode);
            // Auto initialize compare selection if possible
            if (sortedConcepts.length >= 2) {
              setCompareIds({
                id1: sortedConcepts[0].id,
                id2: sortedConcepts[sortedConcepts.length - 1].id
              });
            }
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
            compareMode 
              ? 'bg-white/10 text-white border-white/20' 
              : 'bg-white/5 text-zinc-400 border-white/5 hover:text-white'
          }`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          Compare Versions
        </button>
      </div>

      {/* Side-by-side comparison viewer */}
      {compareMode && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 space-y-4"
          >
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Select two versions from the timeline to compare specifications:</span>
              <span className="font-mono text-zinc-500">SIDE-BY-SIDE ANALYSER</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Side */}
              <div className="space-y-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 relative">
                {c1 ? (
                  <>
                    <div className="aspect-video rounded-lg overflow-hidden border border-white/5">
                      <img src={c1.imageUrl} alt="Compare 1" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-display font-medium text-white">Version {c1.version}</span>
                        <span className="text-[10px] font-mono text-zinc-500">{c1.createdAt}</span>
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{c1.description}</p>
                      <div className="grid grid-cols-2 gap-1 text-[10px] font-mono text-zinc-500 pt-2 border-t border-white/5">
                        <span>STYLE: <span className="text-zinc-300">{c1.style}</span></span>
                        <span>MATERIAL: <span className="text-zinc-300">{c1.material}</span></span>
                        <span>LIGHT: <span className="text-zinc-300">{c1.lighting}</span></span>
                        <span>VIEW: <span className="text-zinc-300">{c1.perspective}</span></span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="aspect-video flex items-center justify-center text-zinc-600 text-xs font-mono">
                    Select first version
                  </div>
                )}
              </div>

              {/* Right Side */}
              <div className="space-y-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 relative">
                {c2 ? (
                  <>
                    <div className="aspect-video rounded-lg overflow-hidden border border-white/5">
                      <img src={c2.imageUrl} alt="Compare 2" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-display font-medium text-white">Version {c2.version}</span>
                        <span className="text-[10px] font-mono text-zinc-500">{c2.createdAt}</span>
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{c2.description}</p>
                      <div className="grid grid-cols-2 gap-1 text-[10px] font-mono text-zinc-500 pt-2 border-t border-white/5">
                        <span>STYLE: <span className="text-zinc-300">{c2.style}</span></span>
                        <span>MATERIAL: <span className="text-zinc-300">{c2.material}</span></span>
                        <span>LIGHT: <span className="text-zinc-300">{c2.lighting}</span></span>
                        <span>VIEW: <span className="text-zinc-300">{c2.perspective}</span></span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="aspect-video flex items-center justify-center text-zinc-600 text-xs font-mono">
                    Select second version
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Sequential Horizontal Flow Card */}
      <div className="relative overflow-x-auto pb-4 scrollbar">
        <div className="flex items-stretch gap-6 min-w-max px-2 py-3">
          {sortedConcepts.map((con, index) => {
            const isActive = activeConceptId === con.id;
            const isComparing1 = compareIds.id1 === con.id;
            const isComparing2 = compareIds.id2 === con.id;
            const isSelectedForCompare = isComparing1 || isComparing2;

            return (
              <React.Fragment key={con.id}>
                {/* Evolution Step Card */}
                <div className="flex flex-col gap-3">
                  <div 
                    onClick={() => onSelectConcept(con.id)}
                    className={`group cursor-pointer rounded-2xl w-60 overflow-hidden metallic-glass border-2 flex flex-col justify-between transition-all duration-300 ${
                      isActive 
                        ? 'border-white/30 shadow-white/5 shadow-xl scale-[1.01]' 
                        : 'border-white/5 hover:border-white/15'
                    }`}
                  >
                    {/* Tiny visual badge */}
                    <div className="relative aspect-video border-b border-white/5 bg-zinc-900 overflow-hidden">
                      <img 
                        src={con.imageUrl} 
                        alt={`v${con.version}`} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className="text-[9px] font-mono tracking-wider bg-black/60 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded uppercase">
                          VERSION {con.version}
                        </span>
                        {isActive && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-md shadow-emerald-400/50" />
                        )}
                      </div>

                      {compareMode && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleCompare(con.id);
                          }}
                          className={`absolute bottom-2.5 right-2.5 px-2 py-1 rounded text-[9px] font-mono tracking-wider flex items-center gap-1 border transition-all ${
                            isSelectedForCompare
                              ? 'bg-white text-black border-white font-medium'
                              : 'bg-black/70 text-zinc-300 border-white/10 hover:border-white/30'
                          }`}
                        >
                          <ArrowLeftRight className="w-2.5 h-2.5" />
                          {isComparing1 ? 'Slot A' : isComparing2 ? 'Slot B' : 'Compare'}
                        </button>
                      )}
                    </div>

                    {/* Metadata text */}
                    <div className="p-3.5 space-y-2">
                      <p className="text-[11px] text-zinc-300 font-sans line-clamp-2 leading-relaxed">
                        {con.description}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-1 mt-1 text-[9px] font-mono text-zinc-500">
                        <span className="px-1.5 py-0.5 rounded bg-white/5 text-zinc-300">{con.style}</span>
                        <span className="px-1.5 py-0.5 rounded bg-white/5 text-zinc-300">{con.material}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connection Arrow */}
                {index < sortedConcepts.length - 1 && (
                  <div className="flex items-center justify-center self-center text-zinc-700">
                    <ArrowRight className="w-5 h-5 animate-pulse" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
