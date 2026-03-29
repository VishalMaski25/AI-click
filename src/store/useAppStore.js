// AI Clipart Generator - Global State Store (Zustand)
import { create } from 'zustand';

export const STYLES = [
  {
    id: 'cartoon',
    name: 'Cartoon',
    icon: '🎨',
    description: 'Bold outlines, vibrant colors',
    prompt: 'cartoon style clipart, bold black outlines, vibrant flat colors, exaggerated proportions, fun and playful, clean vector look',
    colors: ['#FF6B6B', '#FFE66D'],
  },
  {
    id: 'flat',
    name: 'Flat Illustration',
    icon: '🖼️',
    description: 'Minimal, geometric shapes',
    prompt: 'flat illustration style, minimal shadows, solid flat colors, geometric simplified shapes, modern design, clean aesthetic',
    colors: ['#4ECDC4', '#44B09E'],
  },
  {
    id: 'anime',
    name: 'Anime',
    icon: '✨',
    description: 'Japanese animation style',
    prompt: 'anime style art, large expressive eyes, detailed hair, Japanese animation aesthetic, soft shading, vibrant colors, manga inspired',
    colors: ['#FF69B4', '#BA55D3'],
  },
  {
    id: 'pixel',
    name: 'Pixel Art',
    icon: '👾',
    description: '8-bit retro aesthetic',
    prompt: 'pixel art style, 16-bit retro game aesthetic, limited color palette, pixelated, nostalgic, crisp pixels, game sprite style',
    colors: ['#00D4AA', '#7B68EE'],
  },
  {
    id: 'sketch',
    name: 'Sketch',
    icon: '✏️',
    description: 'Pencil drawing, line art',
    prompt: 'pencil sketch style, hand-drawn lines, minimal shading, line art, artistic sketch, charcoal drawing aesthetic, black and white',
    colors: ['#94A3B8', '#CBD5E1'],
  },
];

const useAppStore = create((set, get) => ({
  // Image state
  sourceImage: null, // { uri, width, height, base64 }
  setSourceImage: (image) => set({ sourceImage: image }),
  clearSourceImage: () => set({ sourceImage: null }),

  // Style selection
  selectedStyles: ['cartoon', 'flat', 'anime', 'pixel', 'sketch'], // All selected by default
  toggleStyle: (styleId) => set((state) => {
    const isSelected = state.selectedStyles.includes(styleId);
    if (isSelected && state.selectedStyles.length === 1) return state; // Minimum 1
    return {
      selectedStyles: isSelected
        ? state.selectedStyles.filter((id) => id !== styleId)
        : [...state.selectedStyles, styleId],
    };
  }),
  selectAllStyles: () => set({ selectedStyles: STYLES.map((s) => s.id) }),

  // Custom prompt
  customPrompt: '',
  setCustomPrompt: (prompt) => set({ customPrompt: prompt }),

  // Style intensity (0-100)
  styleIntensity: 75,
  setStyleIntensity: (intensity) => set({ styleIntensity: intensity }),

  // Generation state
  generations: {}, // { [styleId]: { status: 'idle'|'loading'|'done'|'error', imageUri, error } }
  setGenerationStatus: (styleId, data) => set((state) => ({
    generations: {
      ...state.generations,
      [styleId]: { ...state.generations[styleId], ...data },
    },
  })),
  initGenerations: () => set((state) => {
    const gens = {};
    state.selectedStyles.forEach((id) => {
      gens[id] = { status: 'idle', imageUri: null, error: null };
    });
    return { generations: gens };
  }),
  clearGenerations: () => set({ generations: {} }),

  // Generation history
  history: [],
  addToHistory: (entry) => set((state) => ({
    history: [entry, ...state.history].slice(0, 50), // Keep last 50
  })),
  clearHistory: () => set({ history: [] }),

  // UI state
  isGenerating: false,
  setIsGenerating: (val) => set({ isGenerating: val }),
  
  // Rate limiting
  lastGenerationTime: 0,
  setLastGenerationTime: (time) => set({ lastGenerationTime: time }),
  canGenerate: () => {
    const state = get();
    const now = Date.now();
    return now - state.lastGenerationTime > 10000; // 10 seconds cooldown
  },

  // Reset all
  reset: () => set({
    sourceImage: null,
    selectedStyles: STYLES.map((s) => s.id),
    customPrompt: '',
    styleIntensity: 75,
    generations: {},
    isGenerating: false,
  }),
}));

export default useAppStore;
