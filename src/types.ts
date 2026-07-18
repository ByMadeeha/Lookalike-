export type StyleType = 
  | 'Minimalist'
  | 'Industrial'
  | 'Scandinavian'
  | 'Japanese'
  | 'Futuristic'
  | 'Biophilic'
  | 'Luxury'
  | 'Retro'
  | 'Cyberpunk'
  | 'Organic';

export type MaterialType = 
  | 'Glass'
  | 'Concrete'
  | 'Wood'
  | 'Steel'
  | 'Stone'
  | 'Fabric'
  | 'Marble'
  | 'Copper'
  | 'Titanium';

export type LightingType = 
  | 'Golden Hour'
  | 'Morning'
  | 'Night'
  | 'Cloudy'
  | 'Studio'
  | 'Natural'
  | 'Warm'
  | 'Cool';

export type PerspectiveType = 
  | 'Front'
  | 'Side'
  | 'Top'
  | 'Interior'
  | 'Exterior'
  | 'Street View'
  | 'Bird\'s-eye View';

export interface Concept {
  id: string;
  imageUrl: string;
  description: string;
  promptUsed: string;
  style: StyleType;
  material: MaterialType;
  lighting: LightingType;
  perspective: PerspectiveType;
  colors: string[]; // hex codes
  version: number;
  createdAt: string;
}

export interface BoardItem {
  id: string;
  conceptId?: string; // If it's an image card
  x: number;
  y: number;
  width: number;
  height: number;
  isNote: boolean;
  noteText?: string;
  noteColor?: string;
  rotation?: number; // degrees
}

export interface ClarificationQuestion {
  id: string;
  text: string;
  options: string[];
  selectedOption?: string;
}

export interface MoodboardData {
  colors: { name: string; hex: string }[];
  textures: string[];
  materials: string[];
  objects: string[];
  fonts: string[];
  lighting: string;
  vibe: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  concepts: Concept[];
  boardItems: BoardItem[];
  moodboard: MoodboardData | null;
  history: {
    version: number;
    conceptId: string;
    description: string;
    timestamp: string;
  }[];
  questions: ClarificationQuestion[];
  currentStep: 'input' | 'clarify' | 'workspace';
  createdAt: string;
}
