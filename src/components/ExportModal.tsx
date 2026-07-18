import React, { useState } from 'react';
import { 
  X, Download, Printer, Copy, Check, FileText, 
  Sparkles, Award, Compass, Layers, Lightbulb, Map 
} from 'lucide-react';
import { Project, Concept } from '../types';
import GlassPanel from './GlassPanel';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  activeConcept: Concept | null;
}

export default function ExportModal({
  isOpen,
  onClose,
  project,
  activeConcept
}: ExportModalProps) {
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `lookalike-${project.name.toLowerCase().replace(/\s+/g, '-')}-spec.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(null as any), 2000);
  };

  const handleCopyMarkdown = () => {
    if (!activeConcept || !project.moodboard) return;

    const markdownText = `
# LOOKALIKE PRESENTATION SPEC SHEET
**Project:** ${project.name}
**Tagline:** ${project.description}
**Atmosphere / Vibe:** ${project.moodboard.vibe}

## 1. VISION CONCEPT
> ${activeConcept.description}

- **Visual Style:** ${activeConcept.style}
- **Primary Material:** ${activeConcept.material}
- **Lighting Setup:** ${activeConcept.lighting}
- **Perspective Frame:** ${activeConcept.perspective}

## 2. EXTRACTED DESIGN COLOR PALETTE
${project.moodboard.colors.map(col => `- **${col.name}**: ${col.hex}`).join('\n')}

## 3. MOODBOARD CONFIGURATION
- **Tactile Textures:** ${project.moodboard.textures.join(', ')}
- **Structural Materials:** ${project.moodboard.materials.join(', ')}
- **Designer Objects & Furniture:** ${project.moodboard.objects.join(', ')}
- **Typography Pairings:** Display: ${project.moodboard.fonts[0]}, Body: ${project.moodboard.fonts[1]}
- **Lighting Studio Description:** ${project.moodboard.lighting}

---
*Generated via Lookalike — See your imagination before you build it.*
    `;

    navigator.clipboard.writeText(markdownText.trim());
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-zinc-950/90 border border-white/10 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col my-8 max-h-[90vh]">
        
        {/* Modal Top control bar (Not printed) */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between bg-black/20 print:hidden">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-zinc-400" />
            <span className="font-display font-semibold text-sm tracking-wide text-white uppercase">EXPORT CENTER</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyMarkdown}
              className="px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono font-medium text-zinc-300 border border-white/5 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedMarkdown ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedMarkdown ? 'Copied' : 'Copy Spec Markdown'}
            </button>

            <button
              onClick={handleDownloadJSON}
              className="px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono font-medium text-zinc-300 border border-white/5 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5" />}
              {copiedJson ? 'Downloaded' : 'Download JSON Blueprint'}
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-lg bg-white text-black text-xs font-display font-medium flex items-center gap-1.5 hover:bg-zinc-200 transition-all cursor-pointer shadow-lg shadow-white/5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Presentation Sheet Content */}
        <div className="p-8 space-y-8 overflow-y-auto flex-1 bg-zinc-950 text-white print:p-0 print:overflow-visible" id="printable-spec-sheet">
          {/* Sheet Header */}
          <div className="border-b-2 border-white/10 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">LOOKALIKE CONCEPT BOARD</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              </div>
              <h1 className="text-3xl font-display font-bold tracking-tight">{project.name}</h1>
              <p className="text-zinc-400 text-sm font-sans max-w-xl">{project.description}</p>
            </div>

            <div className="text-left md:text-right font-mono text-[10px] text-zinc-500 space-y-1">
              <div>DATE: {new Date().toLocaleDateString()}</div>
              <div>DESIGN DIRECTORY: LK-{project.id.toUpperCase().substring(0,6)}</div>
              <div>ATMOSPHERE: <span className="text-zinc-300 uppercase">{project.moodboard?.vibe || 'PREMIUM'}</span></div>
            </div>
          </div>

          {/* Primary Render Card */}
          {activeConcept ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              {/* Concept Image Block */}
              <div className="md:col-span-7 rounded-2xl overflow-hidden border border-white/10 bg-black aspect-square relative">
                <img 
                  src={activeConcept.imageUrl} 
                  alt={project.name} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[9px] font-mono tracking-widest text-zinc-400 bg-black/60 px-2.5 py-1 rounded uppercase border border-white/5">
                    PRIMARY RENDERING SPEC
                  </span>
                </div>
              </div>

              {/* Design Spec Description Block */}
              <div className="md:col-span-5 flex flex-col justify-between p-6 rounded-2xl bg-white/[0.01] border border-white/5 space-y-6">
                <div className="space-y-4">
                  <span className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase block">DESIGN SPECIFICATION</span>
                  <p className="text-sm text-zinc-200 leading-relaxed font-sans font-light italic">
                    "{activeConcept.description}"
                  </p>
                </div>

                <div className="space-y-3.5 pt-4 border-t border-white/5">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-zinc-500">STYLE LIBRARY</span>
                      <p className="text-xs font-semibold text-zinc-200">{activeConcept.style}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-zinc-500">PRIMARY MATERIAL</span>
                      <p className="text-xs font-semibold text-zinc-200">{activeConcept.material}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-zinc-500">LIGHTING STUDIO</span>
                      <p className="text-xs font-semibold text-zinc-200">{activeConcept.lighting}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-zinc-500">PERSPECTIVE FRAME</span>
                      <p className="text-xs font-semibold text-zinc-200">{activeConcept.perspective}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center border border-white/5 rounded-2xl text-zinc-500">
              No active visual concept rendered yet.
            </div>
          )}

          {/* Color Palette Spec */}
          {project.moodboard && (
            <div className="space-y-4">
              <span className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase block">EXTRACTED COLOR SPECTRUM</span>
              <div className="grid grid-cols-5 gap-3">
                {project.moodboard.colors.map((color, idx) => (
                  <div key={idx} className="flex flex-col gap-2 p-2 rounded-xl bg-white/[0.01] border border-white/5">
                    <div 
                      className="aspect-square w-full rounded-lg shadow-inner" 
                      style={{ backgroundColor: color.hex }}
                    />
                    <div className="flex flex-col gap-0.5 text-left">
                      <span className="text-[10px] font-medium text-zinc-200 truncate">{color.name}</span>
                      <span className="text-[9px] font-mono text-zinc-500">{color.hex.toUpperCase()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Moodboard & Physical Elements Spec */}
          {project.moodboard && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
              <div className="space-y-3.5">
                <span className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase block">MATERIAL & TEXTURAL PALETTE</span>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-zinc-400 block">TACTILE TEXTURES</span>
                    <ul className="text-xs text-zinc-300 list-disc list-inside space-y-1 font-sans">
                      {project.moodboard.textures.map((t, i) => <li key={i}>{t}</li>)}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-zinc-400 block">CONSTRUCTION ELEMENTS</span>
                    <ul className="text-xs text-zinc-300 list-disc list-inside space-y-1 font-sans">
                      {project.moodboard.materials.map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-3.5">
                <span className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase block">ATMOSPHERE & TYPOGRAPHY</span>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-zinc-400 block">TYPOGRAPHY SCHEME</span>
                    <p className="text-xs text-zinc-300 font-display">Display: {project.moodboard.fonts[0]}</p>
                    <p className="text-xs text-zinc-300 font-sans">Body: {project.moodboard.fonts[1]}</p>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-zinc-400 block">SPATIAL PLACEMENTS</span>
                    <div className="flex flex-wrap gap-1">
                      {project.moodboard.objects.map((o, i) => (
                        <span key={i} className="text-[10px] font-sans px-2 py-0.5 bg-white/5 rounded text-zinc-300">{o}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer branding */}
          <div className="border-t border-white/10 pt-6 text-center">
            <p className="text-xs font-display font-medium tracking-tight text-zinc-400">
              Lookalike — See your imagination before you build it.
            </p>
            <p className="text-[9px] font-mono text-zinc-600 mt-1 uppercase">
              POWERED BY SERVER-SIDE GEMINI INTEL & METALLIC GLASS DESIGN PROTOCOLS
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
