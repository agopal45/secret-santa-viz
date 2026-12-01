export type DuckShape = 0 | 1 | 2 | 3;

export interface DuckColorOption {
  id: string;
  label: string;
  fill: string;
  stroke: string;
  beak: string;
}

export const DUCK_COLORS: DuckColorOption[] = [
  { id: 'lemon', label: 'Pastel Lemon', fill: '#F7E98E', stroke: '#DFD27C', beak: '#F3B37A' },
  { id: 'rose', label: 'Pastel Rose', fill: '#F4B6C2', stroke: '#DE9CA9', beak: '#F4C095' },
  { id: 'sky', label: 'Pastel Sky', fill: '#A8D8EA', stroke: '#8FC2D6', beak: '#F5C78E' },
  { id: 'mint', label: 'Pastel Mint', fill: '#B5E2C3', stroke: '#98C9A8', beak: '#F3B37A' },
  { id: 'lavender', label: 'Pastel Lavender', fill: '#D3BBE8', stroke: '#BA9FD1', beak: '#F7E39A' },
  { id: 'peach', label: 'Pastel Peach', fill: '#F7C59F', stroke: '#DDA880', beak: '#F7E39A' },
  { id: 'cream', label: 'Pastel Cream', fill: '#F5EDD0', stroke: '#DBD2B2', beak: '#EEAF7F' },
  { id: 'seafoam', label: 'Pastel Seafoam', fill: '#AEE3DA', stroke: '#92C9BF', beak: '#F5C78E' },
];

export const DUCK_SHAPE_NAMES: Record<DuckShape, string> = {
  0: 'Baseball Cap Duck',
  1: 'Beanie Duck',
  2: 'Shades Duck',
  3: 'Sweater Duck',
};

export interface Participant {
  id: string;
  name: string;
  duckShape: DuckShape;
  duckColorId: string;
  /** Manual position override when user drags a duck on the chalkboard */
  manualPos?: { x: number; y: number } | null;
}

export interface GiftEdge {
  id: string;
  fromId: string;
  toId: string;
  order: number;
}

export type AppPhase = 'setup' | 'presenting';

export interface GameSnapshot {
  participants: Participant[];
  edges: GiftEdge[];
  roots: string[];
  currentGiverId: string | null;
}

export interface AppState extends GameSnapshot {
  phase: AppPhase;
  soundEnabled: boolean;
  showWaitingOnBoard: boolean;
  title: string;
}

export interface ConnectedComponent {
  id: string;
  nodeIds: string[];
  edges: GiftEdge[];
  rootId: string | null;
  isClosedLoop: boolean;
  /** Ordered traversal for rendering chains or cycles cleanly */
  orderedNodeIds: string[];
}
