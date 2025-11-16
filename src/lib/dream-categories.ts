import { CategoryParams, DreamCategory, TierLimits, SubscriptionTier } from '@/types'

// Define all dream category parameters
export const DREAM_CATEGORIES: Record<DreamCategory, CategoryParams> = {
  FLIGHT: {
    category: 'FLIGHT',
    name: 'Volo / Leggerezza',
    description: 'Soaring through skies, clouds, and aerial perspectives',
    visual: {
      elements: ['clouds', 'sky', 'birds', 'horizon', 'sunbeams'],
      movements: ['ascending', 'gliding', 'floating', 'drifting'],
      colors: ['#87CEEB', '#F0F8FF', '#FFE4B5', '#DDA0DD', '#E6E6FA'],
      effects: ['blur', 'parallax', 'depth', 'lens-flare'],
    },
    audio: {
      type: 'ambient-ethereal',
      bpm: 60,
      frequencies: [432, 528, 639],
      atmosphere: 'airy',
    },
    duration: { min: 120, max: 300 },
    mood: { intensity: 0.4, warmth: 0.6, mystery: 0.3 },
  },

  LOVE: {
    category: 'LOVE',
    name: 'Amore / Affetto',
    description: 'Warmth, intimacy, soft lights, romantic atmosphere',
    visual: {
      elements: ['hearts', 'candles', 'roses', 'silk', 'warmGlow'],
      movements: ['pulsing', 'embracing', 'swirling', 'expanding'],
      colors: ['#FF69B4', '#FFB6C1', '#FFC0CB', '#FF1493', '#C71585'],
      effects: ['glow', 'soft-focus', 'warmth', 'vignette'],
    },
    audio: {
      type: 'warm-harmonic',
      bpm: 72,
      frequencies: [396, 528, 741],
      atmosphere: 'intimate',
    },
    duration: { min: 180, max: 300 },
    mood: { intensity: 0.6, warmth: 0.9, mystery: 0.2 },
  },

  ADVENTURE: {
    category: 'ADVENTURE',
    name: 'Avventura / Esplorazione',
    description: 'Forests, luminous tunnels, new worlds, mystery',
    visual: {
      elements: ['trees', 'paths', 'tunnels', 'portals', 'ancient ruins'],
      movements: ['advancing', 'discovering', 'emerging', 'transforming'],
      colors: ['#228B22', '#006400', '#FFD700', '#8B4513', '#DEB887'],
      effects: ['fog', 'light-rays', 'discovery', 'depth'],
    },
    audio: {
      type: 'rhythmic-organic',
      bpm: 85,
      frequencies: [417, 528, 852],
      atmosphere: 'mysterious',
    },
    duration: { min: 150, max: 300 },
    mood: { intensity: 0.7, warmth: 0.5, mystery: 0.8 },
  },

  COSMIC: {
    category: 'COSMIC',
    name: 'Cosmico / Futuristico',
    description: 'Space, stars, nebulae, technology, abstraction',
    visual: {
      elements: ['stars', 'nebulae', 'planets', 'galaxies', 'wormholes'],
      movements: ['orbiting', 'expanding', 'warping', 'pulsating'],
      colors: ['#191970', '#4B0082', '#8A2BE2', '#9400D3', '#00CED1'],
      effects: ['starfield', 'warp', 'glow', 'chromatic-aberration'],
    },
    audio: {
      type: 'synthetic-cosmic',
      bpm: 90,
      frequencies: [432, 639, 963],
      atmosphere: 'vast',
    },
    duration: { min: 180, max: 300 },
    mood: { intensity: 0.5, warmth: 0.3, mystery: 0.9 },
  },

  NATURE: {
    category: 'NATURE',
    name: 'Natura / Calma',
    description: 'Sea, rivers, leaves, sunsets, deep relaxation',
    visual: {
      elements: ['water', 'leaves', 'mountains', 'sunset', 'meadows'],
      movements: ['flowing', 'rustling', 'breathing', 'settling'],
      colors: ['#90EE90', '#3CB371', '#20B2AA', '#FF7F50', '#FFA07A'],
      effects: ['ripple', 'wind', 'light-filter', 'organic-motion'],
    },
    audio: {
      type: 'natural-ambient',
      bpm: 55,
      frequencies: [396, 528, 741],
      atmosphere: 'peaceful',
    },
    duration: { min: 180, max: 300 },
    mood: { intensity: 0.3, warmth: 0.7, mystery: 0.2 },
  },

  ENERGY: {
    category: 'ENERGY',
    name: 'Energia / Rinascita',
    description: 'Power, transformation, force lines, motivation',
    visual: {
      elements: ['lightning', 'fire', 'phoenix', 'spirals', 'energy-waves'],
      movements: ['accelerating', 'exploding', 'rising', 'transforming'],
      colors: ['#FF4500', '#FF6347', '#FFD700', '#FFA500', '#DC143C'],
      effects: ['particle-burst', 'energy-lines', 'bloom', 'motion-blur'],
    },
    audio: {
      type: 'dynamic-powerful',
      bpm: 100,
      frequencies: [417, 639, 852],
      atmosphere: 'empowering',
    },
    duration: { min: 120, max: 240 },
    mood: { intensity: 0.9, warmth: 0.8, mystery: 0.4 },
  },

  SENSUAL: {
    category: 'SENSUAL',
    name: 'Sensuale / Intimo',
    description: 'Shadows, textures (silk/velvet), red/purple lights, emotional tension',
    visual: {
      elements: ['shadows', 'silk', 'velvet', 'curves', 'soft-edges'],
      movements: ['caressing', 'unveiling', 'breathing', 'flowing'],
      colors: ['#8B0000', '#4B0082', '#800020', '#2F0147', '#36013F'],
      effects: ['shadow-play', 'texture-focus', 'intimate-lighting', 'blur'],
    },
    audio: {
      type: 'sensual-deep',
      bpm: 68,
      frequencies: [396, 417, 528],
      atmosphere: 'intimate-tension',
    },
    duration: { min: 180, max: 300 },
    mood: { intensity: 0.7, warmth: 0.8, mystery: 0.6 },
  },
}

// Subscription tier limits
export const TIER_LIMITS: Record<SubscriptionTier, TierLimits> = {
  FREE: {
    generationsPerMonth: 3,
    maxDuration: 120, // 2 minutes
    qualityLevel: 'standard',
    features: ['Basic categories', 'Standard quality', 'Limited history'],
  },
  PRO: {
    generationsPerMonth: 30,
    maxDuration: 240, // 4 minutes
    qualityLevel: 'high',
    features: ['All categories', 'High quality', 'Full history', 'Favorites'],
  },
  PREMIUM: {
    generationsPerMonth: 100,
    maxDuration: 300, // 5 minutes
    qualityLevel: 'ultra',
    features: ['All categories', 'Ultra quality', 'Unlimited history', 'Favorites', 'Priority generation'],
  },
}

// Keywords for category classification
export const CATEGORY_KEYWORDS: Record<DreamCategory, string[]> = {
  FLIGHT: ['volare', 'volo', 'cielo', 'nuvole', 'ali', 'aria', 'leggerezza', 'fluttuare', 'librarsi', 'soaring', 'fly', 'flying', 'sky', 'clouds', 'wings', 'floating', 'air', 'lightness', 'hover'],
  LOVE: ['amore', 'amare', 'cuore', 'affetto', 'romantico', 'abbraccio', 'calore', 'intimità', 'love', 'heart', 'romantic', 'embrace', 'warmth', 'intimate', 'caring', 'tenderness'],
  ADVENTURE: ['avventura', 'esplorare', 'scoprire', 'viaggio', 'foresta', 'mistero', 'tesoro', 'quest', 'adventure', 'explore', 'discover', 'journey', 'forest', 'mystery', 'treasure', 'expedition'],
  COSMIC: ['spazio', 'stelle', 'universo', 'galassia', 'pianeti', 'futuro', 'tecnologia', 'space', 'stars', 'universe', 'galaxy', 'planets', 'future', 'cosmic', 'nebula', 'alien'],
  NATURE: ['natura', 'mare', 'oceano', 'fiume', 'montagna', 'tramonto', 'pace', 'calma', 'nature', 'sea', 'ocean', 'river', 'mountain', 'sunset', 'peace', 'calm', 'forest', 'trees'],
  ENERGY: ['energia', 'forza', 'potere', 'trasformazione', 'rinascita', 'fuoco', 'fulmine', 'energy', 'power', 'strength', 'transformation', 'rebirth', 'fire', 'lightning', 'motivation'],
  SENSUAL: ['sensuale', 'intimo', 'passione', 'desiderio', 'seduzione', 'erotico', 'sensual', 'intimate', 'passion', 'desire', 'seduction', 'erotic', 'touch', 'skin', 'body'],
}

// Blocked/inappropriate keywords
export const BLOCKED_KEYWORDS = [
  'violenza', 'violence', 'morte', 'death', 'sangue', 'blood', 'omicidio', 'murder',
  'stupro', 'rape', 'pedofilia', 'pedophilia', 'bambini', 'children', 'minori', 'minors',
  'droga', 'drugs', 'suicidio', 'suicide', 'tortura', 'torture', 'abuso', 'abuse',
  'terrorismo', 'terrorism', 'razzismo', 'racism', 'odio', 'hate',
]
