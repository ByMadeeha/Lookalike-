import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Move, Maximize2, Trash2, Copy, Plus, Type, 
  Grid, Compass, ZoomIn, ZoomOut, Check, Info, Layout
} from 'lucide-react';
import { BoardItem, Concept } from '../types';
import GlassPanel from './GlassPanel';

interface VisionBoardProps {
  concepts: Concept[];
  boardItems: BoardItem[];
  onUpdateItems: (items: BoardItem[]) => void;
}

export default function VisionBoard({
  concepts,
  boardItems,
  onUpdateItems
}: VisionBoardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    itemId: string;
    startX: number;
    startY: number;
    startItemX: number;
    startItemY: number;
  } | null>(null);

  const [resizeState, setResizeState] = useState<{
    itemId: string;
    startX: number;
    startY: number;
    startWidth: number;
    startHeight: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  // Auto-select the newly added items
  useEffect(() => {
    if (boardItems.length > 0 && !selectedId) {
      setSelectedId(boardItems[boardItems.length - 1].id);
    }
  }, [boardItems.length]);

  // Handle Drag Start
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, item: BoardItem) => {
    e.stopPropagation();
    setSelectedId(item.id);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    setDragState({
      itemId: item.id,
      startX: clientX,
      startY: clientY,
      startItemX: item.x,
      startItemY: item.y
    });
  };

  // Handle Resize Start
  const handleResizeStart = (e: React.MouseEvent | React.TouchEvent, item: BoardItem) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedId(item.id);

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    setResizeState({
      itemId: item.id,
      startX: clientX,
      startY: clientY,
      startWidth: item.width,
      startHeight: item.height
    });
  };

  // Global mousemove/touchmove handlers
  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (dragState) {
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        const deltaX = clientX - dragState.startX;
        const deltaY = clientY - dragState.startY;

        const updatedItems = boardItems.map(item => {
          if (item.id === dragState.itemId) {
            // Bound items within canvas bounds approximately
            const newX = Math.max(0, Math.min(100, dragState.startItemX + (deltaX / (containerRef.current?.offsetWidth || 1)) * 100));
            const newY = Math.max(0, Math.min(100, dragState.startItemY + (deltaY / (containerRef.current?.offsetHeight || 1)) * 100));
            return { ...item, x: newX, y: newY };
          }
          return item;
        });
        onUpdateItems(updatedItems);
      }

      if (resizeState) {
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        const deltaX = clientX - resizeState.startX;
        const deltaY = clientY - resizeState.startY;

        const updatedItems = boardItems.map(item => {
          if (item.id === resizeState.itemId) {
            const newWidth = Math.max(15, Math.min(60, resizeState.startWidth + (deltaX / (containerRef.current?.offsetWidth || 1)) * 100));
            const newHeight = Math.max(15, Math.min(60, resizeState.startHeight + (deltaY / (containerRef.current?.offsetHeight || 1)) * 100));
            return { ...item, width: newWidth, height: newHeight };
          }
          return item;
        });
        onUpdateItems(updatedItems);
      }
    };

    const handleUp = () => {
      setDragState(null);
      setResizeState(null);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [dragState, resizeState, boardItems]);

  // Create new text annotation note
  const handleAddNote = () => {
    const newNote: BoardItem = {
      id: `note-${Date.now()}`,
      x: 20 + Math.random() * 20,
      y: 20 + Math.random() * 20,
      width: 25,
      height: 20,
      isNote: true,
      noteText: 'Tap to write annotation...',
      noteColor: 'rgba(255, 255, 255, 0.05)',
      rotation: Math.floor(Math.random() * 8) - 4
    };
    onUpdateItems([...boardItems, newNote]);
    setSelectedId(newNote.id);
  };

  // Delete Item
  const handleDeleteItem = (id: string) => {
    onUpdateItems(boardItems.filter(item => item.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  // Duplicate Item
  const handleDuplicateItem = (item: BoardItem) => {
    const duplicated: BoardItem = {
      ...item,
      id: `dup-${Date.now()}`,
      x: Math.min(80, item.x + 5),
      y: Math.min(80, item.y + 5),
      rotation: (item.rotation || 0) + 3
    };
    onUpdateItems([...boardItems, duplicated]);
    setSelectedId(duplicated.id);
  };

  // Align to elegant grid
  const handleAlignGrid = () => {
    if (boardItems.length === 0) return;
    const cols = Math.ceil(Math.sqrt(boardItems.length));
    const cardWidth = 80 / cols;
    const cardHeight = 70 / Math.ceil(boardItems.length / cols);

    const aligned = boardItems.map((item, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      return {
        ...item,
        x: 10 + col * (cardWidth + 2),
        y: 10 + row * (cardHeight + 2),
        width: cardWidth,
        height: cardHeight,
        rotation: 0
      };
    });
    onUpdateItems(aligned);
  };

  // Find concept of item
  const getConceptOfItem = (item: BoardItem) => {
    return concepts.find(c => c.id === item.conceptId);
  };

  // Save edited note text
  const handleSaveNote = () => {
    if (editingNoteId) {
      onUpdateItems(boardItems.map(item => {
        if (item.id === editingNoteId) {
          return { ...item, noteText: editingNoteText };
        }
        return item;
      }));
      setEditingNoteId(null);
    }
  };

  return (
    <div className="flex flex-col h-full select-none" id="workspace_canvas">
      {/* Top action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3 rounded-xl bg-white/[0.02] border border-white/5">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-zinc-400" />
          <span className="font-display font-medium text-sm text-zinc-200">Interactive Vision Canvas</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/5 text-zinc-400">
            {boardItems.length} Element{boardItems.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAddNote}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-200 border border-white/5 transition-all"
          >
            <Type className="w-3.5 h-3.5 text-zinc-400" />
            Add Note
          </button>
          
          <button
            onClick={handleAlignGrid}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-200 border border-white/5 transition-all"
          >
            <Grid className="w-3.5 h-3.5 text-zinc-400" />
            Align Grid
          </button>
        </div>
      </div>

      {/* Main Canvas Stage */}
      <div 
        ref={containerRef}
        onClick={() => setSelectedId(null)}
        className="flex-1 min-h-[500px] bg-zinc-950/80 rounded-2xl border border-white/5 relative overflow-hidden pattern-grid cursor-crosshair shadow-inner"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      >
        {boardItems.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none">
            <Layout className="w-12 h-12 text-zinc-600 mb-4 stroke-[1.2]" />
            <p className="font-display text-zinc-300 font-medium text-lg">Your workspace is waiting.</p>
            <p className="text-zinc-500 text-sm mt-1 max-w-sm">
              Use the Vision Builder on the left to materialize your first concept or add a custom annotation note above.
            </p>
          </div>
        ) : (
          boardItems.map((item) => {
            const concept = getConceptOfItem(item);
            const isSelected = selectedId === item.id;

            return (
              <div
                key={item.id}
                style={{
                  position: 'absolute',
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  width: `${item.width}%`,
                  height: `${item.height}%`,
                  transform: `rotate(${item.rotation || 0}deg)`,
                  zIndex: isSelected ? 30 : 10,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(item.id);
                }}
                className={`group border rounded-xl overflow-hidden shadow-2xl transition-shadow ${
                  isSelected 
                    ? 'border-white/30 shadow-white/5 shadow-2xl ring-2 ring-white/5 z-50' 
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                {/* Drag Handle Top Bar */}
                <div 
                  onMouseDown={(e) => handleDragStart(e, item)}
                  onTouchStart={(e) => handleDragStart(e, item)}
                  className="absolute top-0 left-0 right-0 h-8 bg-black/60 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-2 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity z-20"
                >
                  <div className="flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="text-[10px] font-mono text-zinc-400 tracking-wider uppercase">
                      {item.isNote ? 'Annotation' : `Concept v${concept?.version || 1}`}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDuplicateItem(item); }}
                      className="p-1 hover:bg-white/10 rounded text-zinc-300"
                      title="Duplicate"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }}
                      className="p-1 hover:bg-red-500/20 rounded text-red-400"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Content Rendering */}
                {item.isNote ? (
                  <div 
                    className="w-full h-full p-4 pt-10 flex flex-col justify-between"
                    style={{
                      background: 'rgba(255, 255, 255, 0.02)',
                      backdropFilter: 'blur(15px)',
                    }}
                  >
                    {editingNoteId === item.id ? (
                      <textarea
                        autoFocus
                        value={editingNoteText}
                        onChange={(e) => setEditingNoteText(e.target.value)}
                        onBlur={handleSaveNote}
                        className="w-full flex-1 bg-transparent border-0 outline-none resize-none text-sm text-zinc-200 font-sans"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSaveNote();
                          }
                        }}
                      />
                    ) : (
                      <div 
                        onDoubleClick={() => {
                          setEditingNoteId(item.id);
                          setEditingNoteText(item.noteText || '');
                        }}
                        className="text-sm text-zinc-200 font-sans flex-1 overflow-y-auto cursor-text whitespace-pre-wrap leading-relaxed select-text"
                      >
                        {item.noteText}
                      </div>
                    )}
                    <div className="text-[9px] text-zinc-500 font-mono flex items-center justify-between border-t border-white/5 pt-1.5 mt-2">
                      <span>Double tap to edit</span>
                      <Type className="w-2.5 h-2.5 text-zinc-500" />
                    </div>
                  </div>
                ) : (
                  concept && (
                    <div className="w-full h-full relative group/img">
                      <img
                        src={concept.imageUrl}
                        alt={concept.description}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover pointer-events-none"
                      />
                      
                      {/* Gradient overlay inside image element */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 pt-8 flex flex-col justify-end pointer-events-none">
                        <span className="text-xs font-display font-medium text-white line-clamp-1">
                          {concept.description}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="text-[9px] font-mono bg-white/10 px-1.5 py-0.5 rounded text-zinc-300">
                            {concept.style}
                          </span>
                          <span className="text-[9px] font-mono bg-white/10 px-1.5 py-0.5 rounded text-zinc-300">
                            {concept.material}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                )}

                {/* Selected Ring and Custom Resize Handle */}
                {isSelected && (
                  <>
                    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-white z-40 pointer-events-none" />
                    <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-white z-40 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-white z-40 pointer-events-none" />
                    <div 
                      onMouseDown={(e) => handleResizeStart(e, item)}
                      onTouchStart={(e) => handleResizeStart(e, item)}
                      className="absolute bottom-0 right-0 w-5 h-5 bg-white/15 hover:bg-white/30 backdrop-blur-md rounded-tl-lg flex items-center justify-center cursor-se-resize z-40 border-l border-t border-white/25 shadow-lg"
                    >
                      <Maximize2 className="w-3 h-3 text-white rotate-90" />
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Floating help menu */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500 font-mono px-1">
        <div className="flex items-center gap-1">
          <Info className="w-3 h-3" />
          <span>Click elements to select. Drag top bars to organize. Drag bottom right corner to scale.</span>
        </div>
        <span>Use "Align Grid" to clean workspace.</span>
      </div>
    </div>
  );
}
