import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Plus, Trash2, Folder, Play, ArrowRight, ChevronRight, 
  ChevronLeft, Layout, RefreshCw, Compass, Eye, Layers, Lightbulb, 
  Palette, Info, HelpCircle, FileText, Download, Copy, LayoutGrid, Globe
} from 'lucide-react';
import { 
  Project, Concept, BoardItem, ClarificationQuestion, MoodboardData,
  StyleType, MaterialType, LightingType, PerspectiveType 
} from './types';
import GlassPanel from './components/GlassPanel';
import VisionBoard from './components/VisionBoard';
import MoodboardView from './components/MoodboardView';
import StyleStudio from './components/StyleStudio';
import IdeaEvolutionView from './components/IdeaEvolutionView';
import ExportModal from './components/ExportModal';

// Sample preloaded project to give a beautiful, instant experience
const SEED_PROJECTS: Project[] = [
  {
    id: 'greenhouse-cafe',
    name: 'Greenhouse Café',
    description: 'A minimalist Scandinavian café enclosed inside a botanical steel greenhouse structure.',
    currentStep: 'workspace',
    createdAt: new Date().toLocaleDateString(),
    questions: [],
    moodboard: {
      colors: [
        { name: 'Sage Green', hex: '#6B8E23' },
        { name: 'White Terrazzo', hex: '#F3F4F6' },
        { name: 'Smoked Ash Wood', hex: '#4B5563' },
        { name: 'Matte Charcoal Steel', hex: '#1F2937' },
        { name: 'Brass Accents', hex: '#D97706' }
      ],
      textures: ['Natural wood grain', 'Porous travertine stone', 'Polished matte steel'],
      materials: ['Glass', 'Concrete', 'Ash Wood'],
      objects: ['Hanging botanical planters', 'Ligne Roset Togo chairs', 'Sleek cylindrical tube lighting'],
      fonts: ['Space Grotesk', 'Inter Tight'],
      lighting: 'Morning solar rays passing through glass, casting detailed leaf shadows and linear reflections.',
      vibe: 'Scandinavian - Serene - Organic'
    },
    concepts: [
      {
        id: 'c1',
        imageUrl: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1000&q=80',
        description: 'V1 Concept Spec: External view of the botanical greenhouse structure under soft dawn light.',
        promptUsed: 'A minimalist café inside a greenhouse. Style: Scandinavian. Material: Glass. Lighting: Morning.',
        style: 'Scandinavian',
        material: 'Glass',
        lighting: 'Morning',
        perspective: 'Exterior',
        colors: ['#6B8E23', '#F3F4F6', '#4B5563', '#1F2937', '#D97706'],
        version: 1,
        createdAt: '10:12 AM'
      },
      {
        id: 'c2',
        imageUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=80',
        description: 'V2 Refinement: Warm interior layout featuring minimalist Ash Wood counters and custom seating.',
        promptUsed: 'A minimalist café inside a greenhouse. Style: Scandinavian. Material: Wood. Lighting: Natural.',
        style: 'Scandinavian',
        material: 'Wood',
        lighting: 'Natural',
        perspective: 'Interior',
        colors: ['#8B5A2B', '#EAE0D5', '#3D3D3D', '#C6AC8F', '#5E503F'],
        version: 2,
        createdAt: '11:04 AM'
      }
    ],
    history: [
      { version: 1, conceptId: 'c1', description: 'Initial concept generation focusing on exterior structural integrity.', timestamp: '10:12 AM' },
      { version: 2, conceptId: 'c2', description: 'Refined interior view with furniture, textures, and bespoke lighting analysis.', timestamp: '11:04 AM' }
    ],
    boardItems: [
      {
        id: 'bi-1',
        conceptId: 'c1',
        x: 10,
        y: 12,
        width: 32,
        height: 32,
        isNote: false
      },
      {
        id: 'bi-2',
        conceptId: 'c2',
        x: 46,
        y: 12,
        width: 32,
        height: 32,
        isNote: false
      },
      {
        id: 'bi-note-1',
        x: 10,
        y: 48,
        width: 25,
        height: 18,
        isNote: true,
        noteText: 'KEY FOCUS: Keep steel framing as thin and structural as possible to maximize light transmission.',
        noteColor: 'rgba(255, 255, 255, 0.05)',
        rotation: -2
      },
      {
        id: 'bi-note-2',
        x: 38,
        y: 48,
        width: 25,
        height: 18,
        isNote: true,
        noteText: 'MATERIAL DECISION: Opt for light-colored travertine stone floors to maintain Scandinavian brightness.',
        noteColor: 'rgba(255, 255, 255, 0.05)',
        rotation: 3
      }
    ]
  }
];

export default function App() {
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('lookalike_projects');
    return saved ? JSON.parse(saved) : SEED_PROJECTS;
  });

  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    const saved = localStorage.getItem('lookalike_projects');
    return saved && JSON.parse(saved).length > 0 ? JSON.parse(saved)[0].id : 'greenhouse-cafe';
  });

  // Current builder states
  const [showLanding, setShowLanding] = useState(true);
  const [newProjectName, setNewProjectName] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  
  // Refined workspace controls
  const [activeTab, setActiveTab] = useState<'board' | 'moodboard' | 'evolution'>('board');
  const [activeConceptId, setActiveConceptId] = useState<string | null>(null);
  
  // Custom design specs selected in workspace
  const [selectedStyle, setSelectedStyle] = useState<StyleType>('Minimalist');
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialType>('Glass');
  const [selectedLighting, setSelectedLighting] = useState<LightingType>('Natural');
  const [selectedPerspective, setSelectedPerspective] = useState<PerspectiveType>('Front');
  
  // Loading & status states
  const [loadingClarify, setLoadingClarify] = useState(false);
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Active Project Reference
  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  // Save projects to localStorage whenever changed
  useEffect(() => {
    localStorage.setItem('lookalike_projects', JSON.stringify(projects));
  }, [projects]);

  // Sync design studio selectors with active concept
  useEffect(() => {
    if (activeProject && activeProject.concepts.length > 0) {
      const activeConcept = activeProject.concepts.find(c => c.id === activeConceptId) || activeProject.concepts[activeProject.concepts.length - 1];
      if (activeConcept) {
        setActiveConceptId(activeConcept.id);
        setSelectedStyle(activeConcept.style);
        setSelectedMaterial(activeConcept.material);
        setSelectedLighting(activeConcept.lighting);
        setSelectedPerspective(activeConcept.perspective);
      }
    } else {
      setActiveConceptId(null);
    }
  }, [activeProjectId, activeConceptId]);

  // Create Project
  const handleCreateProject = () => {
    if (!newPrompt.trim()) return;

    const name = newProjectName.trim() || `Concept ${projects.length + 1}`;
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      name,
      description: newPrompt.substring(0, 120) + (newPrompt.length > 120 ? '...' : ''),
      concepts: [],
      boardItems: [],
      moodboard: null,
      history: [],
      questions: [],
      currentStep: 'clarify',
      createdAt: new Date().toLocaleDateString()
    };

    setProjects([newProj, ...projects]);
    setActiveProjectId(newProj.id);
    setShowLanding(false);
    setNewProjectName('');

    // Call server to fetch smart questions
    fetchQuestions(newProj.id, newPrompt);
  };

  // Fetch Clarification questions from Gemini
  const fetchQuestions = async (projId: string, promptText: string) => {
    setLoadingClarify(true);
    setApiError(null);
    try {
      const response = await fetch('/api/project/clarify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText })
      });

      const data = await response.json();
      if (data.questions) {
        setProjects(prev => prev.map(p => {
          if (p.id === projId) {
            return {
              ...p,
              questions: data.questions
            };
          }
          return p;
        }));
      }
    } catch (err) {
      console.error(err);
      setApiError('Unable to clarify details. Proceeding with standard design presets.');
    } finally {
      setLoadingClarify(false);
    }
  };

  // Handle Question Answer Selection
  const handleSelectAnswer = (qId: string, val: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        const updatedQs = p.questions.map(q => {
          if (q.id === qId) {
            return { ...q, selectedOption: val };
          }
          return q;
        });
        return { ...p, questions: updatedQs };
      }
      return p;
    }));
  };

  // Submit refinement questions and trigger image rendering
  const handleCompleteClarification = async () => {
    if (!activeProject) return;

    setLoadingGenerate(true);
    setApiError(null);

    // Compile answers
    const answers: Record<string, string> = {};
    activeProject.questions.forEach(q => {
      if (q.selectedOption) {
        answers[q.text] = q.selectedOption;
      }
    });

    try {
      const res = await fetch('/api/project/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: activeProject.description,
          answers,
          style: selectedStyle,
          material: selectedMaterial,
          lighting: selectedLighting,
          perspective: selectedPerspective
        })
      });

      const data = await res.json();
      if (res.ok) {
        const newConcept: Concept = {
          id: `concept-${Date.now()}`,
          imageUrl: data.imageUrl,
          description: data.refinedDescription,
          promptUsed: data.promptUsed,
          style: selectedStyle,
          material: selectedMaterial,
          lighting: selectedLighting,
          perspective: selectedPerspective,
          colors: data.colors.map((c: any) => c.hex),
          version: 1,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        const newBoardItem: BoardItem = {
          id: `bi-${Date.now()}`,
          conceptId: newConcept.id,
          x: 20,
          y: 20,
          width: 40,
          height: 40,
          isNote: false
        };

        const textNote: BoardItem = {
          id: `bi-note-${Date.now()}`,
          x: 20,
          y: 65,
          width: 25,
          height: 18,
          isNote: true,
          noteText: `Refinement notes for ${selectedStyle} model...`,
          noteColor: 'rgba(255,255,255,0.03)',
          rotation: -2
        };

        const moodboard: MoodboardData = {
          colors: data.colors,
          textures: data.moodboard.textures,
          materials: data.moodboard.materials,
          objects: data.moodboard.objects,
          fonts: data.moodboard.fonts,
          lighting: data.moodboard.lighting,
          vibe: data.moodboard.vibe
        };

        setProjects(prev => prev.map(p => {
          if (p.id === activeProjectId) {
            return {
              ...p,
              concepts: [newConcept],
              boardItems: [newBoardItem, textNote],
              moodboard,
              history: [{
                version: 1,
                conceptId: newConcept.id,
                description: 'First visualization cycle completed.',
                timestamp: newConcept.createdAt
              }],
              currentStep: 'workspace'
            };
          }
          return p;
        }));

        setActiveConceptId(newConcept.id);
      } else {
        setApiError(data.error || 'Visualization generation failed.');
      }
    } catch (err) {
      console.error(err);
      setApiError('Network connection issue. Please check configuration.');
    } finally {
      setLoadingGenerate(false);
    }
  };

  // Evolve Vision (triggers from Design studio controls)
  const handleTriggerEvolve = async () => {
    if (!activeProject) return;

    setLoadingGenerate(true);
    setApiError(null);

    const nextVersionNum = activeProject.concepts.length + 1;

    try {
      const res = await fetch('/api/project/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: activeProject.description,
          style: selectedStyle,
          material: selectedMaterial,
          lighting: selectedLighting,
          perspective: selectedPerspective
        })
      });

      const data = await res.json();
      if (res.ok) {
        const newConcept: Concept = {
          id: `concept-${Date.now()}`,
          imageUrl: data.imageUrl,
          description: data.refinedDescription,
          promptUsed: data.promptUsed,
          style: selectedStyle,
          material: selectedMaterial,
          lighting: selectedLighting,
          perspective: selectedPerspective,
          colors: data.colors.map((c: any) => c.hex),
          version: nextVersionNum,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        const newBoardItem: BoardItem = {
          id: `bi-${Date.now()}`,
          conceptId: newConcept.id,
          x: 15 + (nextVersionNum * 5) % 30,
          y: 15 + (nextVersionNum * 5) % 30,
          width: 38,
          height: 38,
          isNote: false
        };

        const moodboard: MoodboardData = {
          colors: data.colors,
          textures: data.moodboard.textures,
          materials: data.moodboard.materials,
          objects: data.moodboard.objects,
          fonts: data.moodboard.fonts,
          lighting: data.moodboard.lighting,
          vibe: data.moodboard.vibe
        };

        setProjects(prev => prev.map(p => {
          if (p.id === activeProjectId) {
            return {
              ...p,
              concepts: [...p.concepts, newConcept],
              boardItems: [...p.boardItems, newBoardItem],
              moodboard,
              history: [...p.history, {
                version: nextVersionNum,
                conceptId: newConcept.id,
                description: `Evolution Cycle #${nextVersionNum} to ${selectedStyle}/${selectedMaterial}.`,
                timestamp: newConcept.createdAt
              }]
            };
          }
          return p;
        }));

        setActiveConceptId(newConcept.id);
        setActiveTab('board');
      } else {
        setApiError(data.error || 'Visualization evolution failed.');
      }
    } catch (err) {
      console.error(err);
      setApiError('Failed to contact visualization node.');
    } finally {
      setLoadingGenerate(false);
    }
  };

  // Switch Workspace projects
  const handleSwitchProject = (id: string) => {
    setActiveProjectId(id);
    setActiveTab('board');
    setApiError(null);
  };

  // Delete Project
  const handleDeleteProject = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const remaining = projects.filter(p => p.id !== id);
    setProjects(remaining);
    if (remaining.length > 0) {
      setActiveProjectId(remaining[0].id);
    } else {
      setShowLanding(true);
    }
  };

  // Pre-fill prompts based on samples
  const handleSelectSamplePrompt = (text: string) => {
    setNewPrompt(text);
  };

  const getActiveConcept = () => {
    if (!activeProject) return null;
    return activeProject.concepts.find(c => c.id === activeConceptId) || activeProject.concepts[activeProject.concepts.length - 1] || null;
  };

  const currentActiveConcept = getActiveConcept();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col relative overflow-hidden" id="lookalike_app">
      {/* Absolute Ambient Background Lights */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[50%] rounded-full bg-indigo-900/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/10 blur-[120px] pointer-events-none" />

      {/* Main Premium Floating Header */}
      <header className="px-6 py-4 border-b border-white/5 bg-black/40 backdrop-blur-md z-40 flex items-center justify-between sticky top-0 print:hidden">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setShowLanding(true)}>
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-white to-zinc-400 p-[1px]">
            <div className="w-full h-full bg-black rounded-[7px] flex items-center justify-center overflow-hidden">
              <Sparkles className="w-4 h-4 text-white animate-pulse" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold tracking-tight text-white leading-tight">LOOKALIKE</span>
            <span className="text-[9px] font-mono tracking-widest text-zinc-400">IMAGINATION DECK</span>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-3">
          {!showLanding && activeProject?.currentStep === 'workspace' && (
            <button
              onClick={() => setIsExportOpen(true)}
              className="px-4 py-1.5 rounded-lg bg-white text-black font-display font-medium text-xs tracking-wide flex items-center gap-1.5 shadow-lg shadow-white/5 hover:bg-zinc-200 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Presentation</span>
            </button>
          )}

          <button
            onClick={() => {
              setShowLanding(true);
              setNewPrompt('');
            }}
            className="text-xs font-mono px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/5 transition-all"
          >
            New Project +
          </button>
        </div>
      </header>

      {/* Primary Routing Deck */}
      <main className="flex-1 flex flex-col z-10 relative">
        <AnimatePresence mode="wait">
          
          {/* LANDING PAGE ROUTE */}
          {showLanding ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 max-w-5xl mx-auto px-6 py-12 flex flex-col justify-center items-center text-center gap-8"
            >
              <div className="space-y-4 max-w-3xl">
                {/* Micro tech badge */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono tracking-wider text-zinc-400 uppercase">
                  <Globe className="w-3.5 h-3.5 text-zinc-400" />
                  PREMIUM CREATIVE OS
                </div>

                <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tight text-white leading-[1.1]">
                  What does your idea <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 via-white to-zinc-400 font-extrabold relative">
                    actually look like?
                  </span>
                </h1>
                
                <p className="text-zinc-400 text-base md:text-lg max-w-2xl mx-auto font-sans leading-relaxed">
                  The hardest part of creating isn't building.
                  It's helping others see what's inside your mind. See your imagination before you build it.
                </p>
              </div>

              {/* Central Concept Builder Panel */}
              <GlassPanel className="w-full max-w-2xl p-6 text-left space-y-4" animate={true} delay={0.15}>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono uppercase tracking-widest text-zinc-500">PROJECT IDENTITY</label>
                  <input
                    type="text"
                    placeholder="Project Name (e.g. Minimalist Café Greenhouse)"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-sm outline-none focus:border-white/20 transition-all font-display text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono uppercase tracking-widest text-zinc-500">IMAGINATION STREAM (NATURAL LANGUAGE)</label>
                  <textarea
                    rows={4}
                    placeholder="Describe any idea. E.g. A minimalist boutique hotel on a volcanic cliffside, black concrete pools, biophilic garden atrium, high-contrast copper lighting."
                    value={newPrompt}
                    onChange={(e) => setNewPrompt(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.02] border border-white/5 text-sm outline-none focus:border-white/20 transition-all leading-relaxed font-sans text-zinc-200 resize-none"
                  />
                </div>

                {/* Micro Sample Prompt Tags */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">TRY SAMPLES:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'A futuristic floating city powered by wind.',
                      'A children\'s classroom inspired by nature.',
                      'A volcanic cliffside minimalist boutique hotel.'
                    ].map((sample) => (
                      <button
                        key={sample}
                        onClick={() => handleSelectSamplePrompt(sample)}
                        className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-[11px] text-zinc-400 hover:text-white transition-all border border-white/5 cursor-pointer"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-3">
                  {projects.length > 0 && (
                    <button
                      onClick={() => {
                        setShowLanding(false);
                        // Jump directly to the active project workspace
                        const activeP = projects[0];
                        setActiveProjectId(activeP.id);
                      }}
                      className="text-xs font-mono px-3.5 py-2 rounded-xl text-zinc-400 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Folder className="w-3.5 h-3.5" />
                      Restore Active Board
                    </button>
                  )}

                  <button
                    onClick={handleCreateProject}
                    disabled={!newPrompt.trim()}
                    className="relative px-5 py-2.5 rounded-xl bg-white text-black font-display font-medium text-xs tracking-wider flex items-center gap-2 shadow-xl hover:shadow-white/10 hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span>START VISUALIZING</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </GlassPanel>

              {/* Aesthetic Floating Mockups Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-4xl mt-6">
                {[
                  {
                    title: 'Aesthetic Interior Frame',
                    url: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=600&q=80',
                    vibe: 'Japanese / Minimalist'
                  },
                  {
                    title: 'Futuristic Organic Glass',
                    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
                    vibe: 'Modernism / Luxury'
                  },
                  {
                    title: 'Lush Cliffside Render',
                    url: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=600&q=80',
                    vibe: 'Biophilic / Concrete'
                  }
                ].map((mock, i) => (
                  <GlassPanel 
                    key={i} 
                    className={`p-1.5 overflow-hidden group ${i === 2 ? 'hidden md:block' : ''}`}
                    animate={true} 
                    delay={0.3 + i * 0.1}
                  >
                    <div className="aspect-video sm:aspect-[4/3] rounded-xl overflow-hidden relative border border-white/5">
                      <img 
                        src={mock.url} 
                        alt={mock.title} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" 
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-3 flex flex-col items-start text-left pointer-events-none">
                        <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase">{mock.vibe}</span>
                        <span className="text-xs font-display font-medium text-white line-clamp-1 mt-0.5">{mock.title}</span>
                      </div>
                    </div>
                  </GlassPanel>
                ))}
              </div>
            </motion.div>
          ) : (
            
            /* WORKSPACE ROUTE PANEL */
            <motion.div
              key="workspace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col md:flex-row"
            >
              
              {/* SIDE RAIL: PROJECT LIST & DESIGN INPUT */}
              <aside className="w-full md:w-[320px] shrink-0 border-r border-white/5 bg-zinc-950/50 p-5 flex flex-col justify-between gap-6 print:hidden">
                <div className="space-y-6">
                  {/* Project directory dropdown */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">PROJECT DECK</label>
                    <div className="space-y-1.5 max-h-[160px] overflow-y-auto scrollbar">
                      {projects.map((p) => {
                        const isCurrent = p.id === activeProjectId;
                        return (
                          <div
                            key={p.id}
                            onClick={() => handleSwitchProject(p.id)}
                            className={`px-3 py-2 rounded-xl flex items-center justify-between border cursor-pointer transition-all duration-200 ${
                              isCurrent
                                ? 'bg-white/5 border-white/15 text-white font-medium'
                                : 'bg-transparent border-transparent text-zinc-400 hover:bg-white/[0.02] hover:text-zinc-200'
                            }`}
                          >
                            <span className="text-xs font-display truncate pr-2">{p.name}</span>
                            <div className="flex items-center gap-1.5">
                              {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow shadow-emerald-400" />}
                              <button
                                onClick={(e) => handleDeleteProject(e, p.id)}
                                className="p-1 rounded hover:bg-white/10 text-zinc-500 hover:text-red-400"
                                title="Delete Project"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Base prompt details */}
                  {activeProject && (
                    <div className="space-y-2 pt-4 border-t border-white/5">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">BASE PROMPT SPEC</label>
                      <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 relative group">
                        <p className="text-xs text-zinc-300 font-sans leading-relaxed">
                          {activeProject.description}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Active Concept Specs (If workspace is open) */}
                  {activeProject?.currentStep === 'workspace' && currentActiveConcept && (
                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <StyleStudio
                        style={selectedStyle}
                        material={selectedMaterial}
                        lighting={selectedLighting}
                        perspective={selectedPerspective}
                        onChangeStyle={setSelectedStyle}
                        onChangeMaterial={setSelectedMaterial}
                        onChangeLighting={setSelectedLighting}
                        onChangePerspective={setSelectedPerspective}
                        onTriggerEvolve={handleTriggerEvolve}
                        loading={loadingGenerate}
                      />
                    </div>
                  )}
                </div>

                <div className="text-[9px] font-mono text-zinc-600 uppercase border-t border-white/5 pt-4">
                  MODEL NODE: gemini-3.5-flash
                </div>
              </aside>

              {/* MAIN CONTENT SPACE */}
              <section className="flex-1 bg-zinc-950 p-6 flex flex-col min-w-0">
                
                {/* INTERACTIVE CLARIFICATION STEP */}
                {activeProject?.currentStep === 'clarify' && (
                  <div className="max-w-xl mx-auto w-full py-12 flex-1 flex flex-col justify-center space-y-8">
                    <div className="space-y-2 text-center">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono tracking-wider text-zinc-400 uppercase">
                        <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
                        AI CLARIFICATION PHASE
                      </div>
                      <h2 className="text-2xl md:text-3xl font-display font-semibold tracking-tight text-white">
                        Refining Your Imagination
                      </h2>
                      <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
                        Instead of guessing, the intelligence asks specific questions to anchor your concept to physical materials and configurations.
                      </p>
                    </div>

                    {loadingClarify ? (
                      <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
                        <RefreshCw className="w-8 h-8 text-zinc-400 animate-spin" />
                        <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest animate-pulse">
                          EVALUATING STREAMING PROMPT SPEC...
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {activeProject.questions.map((q) => (
                          <GlassPanel key={q.id} className="p-4" animate={false}>
                            <h4 className="text-xs font-display font-medium text-white mb-3 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                              {q.text}
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                              {q.options.map((opt) => {
                                const isSelected = q.selectedOption === opt;
                                return (
                                  <button
                                    key={opt}
                                    onClick={() => handleSelectAnswer(q.id, opt)}
                                    className={`px-3 py-2 rounded-xl text-xs font-sans text-left border transition-all duration-200 ${
                                      isSelected
                                        ? 'bg-white/10 text-white border-white/20 font-semibold shadow-lg'
                                        : 'bg-white/[0.01] text-zinc-400 border-white/5 hover:bg-white/5'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </GlassPanel>
                        ))}

                        {apiError && (
                          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 text-center">
                            {apiError}
                          </div>
                        )}

                        <div className="pt-4 border-t border-white/5 flex justify-end">
                          <button
                            onClick={handleCompleteClarification}
                            disabled={loadingGenerate || activeProject.questions.some(q => !q.selectedOption)}
                            className="px-5 py-2.5 rounded-xl bg-white text-black font-display font-medium text-xs tracking-wider flex items-center gap-2 shadow-xl hover:bg-zinc-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {loadingGenerate ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>MATERIALIZING RENDER...</span>
                              </>
                            ) : (
                              <>
                                <span>GENERATE VISUALIZATION</span>
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* WORKSPACE STEP DISPLAY (WORKSPACE VIEWPORT) */}
                {activeProject?.currentStep === 'workspace' && (
                  <div className="flex-1 flex flex-col gap-6">
                    {/* Header Workspace Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4 print:hidden">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase block">ACTIVE PROJECT</span>
                        <h2 className="text-xl font-display font-bold text-white">{activeProject.name}</h2>
                      </div>

                      {/* Tab List */}
                      <div className="flex items-center gap-1 bg-white/5 border border-white/5 p-1 rounded-xl">
                        {[
                          { id: 'board', label: 'Vision Board', icon: Layout },
                          { id: 'moodboard', label: 'Moodboard spec', icon: Palette },
                          { id: 'evolution', label: 'Idea Evolution', icon: RefreshCw }
                        ].map((tab) => {
                          const isCurrent = activeTab === tab.id;
                          const TabIcon = tab.icon;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => setActiveTab(tab.id as any)}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                                isCurrent
                                  ? 'bg-white text-black shadow-md'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              <TabIcon className="w-3.5 h-3.5" />
                              <span>{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {apiError && (
                      <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 text-center">
                        {apiError}
                      </div>
                    )}

                    {/* Active Viewport Router */}
                    <div className="flex-1 min-h-0">
                      <AnimatePresence mode="wait">
                        {activeTab === 'board' && (
                          <motion.div
                            key="board-tab"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="h-full"
                          >
                            <VisionBoard
                              concepts={activeProject.concepts}
                              boardItems={activeProject.boardItems}
                              onUpdateItems={(items) => {
                                setProjects(prev => prev.map(p => {
                                  if (p.id === activeProjectId) {
                                    return { ...p, boardItems: items };
                                  }
                                  return p;
                                }));
                              }}
                            />
                          </motion.div>
                        )}

                        {activeTab === 'moodboard' && (
                          <motion.div
                            key="moodboard-tab"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                          >
                            <MoodboardView
                              moodboard={activeProject.moodboard}
                              conceptImageUrl={currentActiveConcept?.imageUrl}
                            />
                          </motion.div>
                        )}

                        {activeTab === 'evolution' && (
                          <motion.div
                            key="evolution-tab"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                          >
                            <IdeaEvolutionView
                              concepts={activeProject.concepts}
                              activeConceptId={activeConceptId}
                              onSelectConcept={(id) => {
                                setActiveConceptId(id);
                                const con = activeProject.concepts.find(c => c.id === id);
                                if (con) {
                                  setSelectedStyle(con.style);
                                  setSelectedMaterial(con.material);
                                  setSelectedLighting(con.lighting);
                                  setSelectedPerspective(con.perspective);
                                }
                              }}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                  </div>
                )}

              </section>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Presentation Sheet Exporter overlay */}
      {activeProject && (
        <ExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          project={activeProject}
          activeConcept={currentActiveConcept}
        />
      )}
    </div>
  );
}
