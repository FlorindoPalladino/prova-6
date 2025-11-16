// Dream Categories
export type DreamCategory =
  | 'FLIGHT'      // Volo / Leggerezza
  | 'LOVE'        // Amore / Affetto
  | 'ADVENTURE'   // Avventura / Esplorazione
  | 'COSMIC'      // Cosmico / Futuristico
  | 'NATURE'      // Natura / Calma
  | 'ENERGY'      // Energia / Rinascita
  | 'SENSUAL'     // Sensuale / Intimo

// Category parameters for generation
export interface CategoryParams {
  category: DreamCategory
  name: string
  description: string
  visual: {
    elements: string[]
    movements: string[]
    colors: string[]
    effects: string[]
  }
  audio: {
    type: string
    bpm: number
    frequencies: number[]
    atmosphere: string
  }
  duration: {
    min: number
    max: number
  }
  mood: {
    intensity: number // 0-1
    warmth: number    // 0-1
    mystery: number   // 0-1
  }
}

// User subscription tiers
export type SubscriptionTier = 'FREE' | 'PRO' | 'PREMIUM'

export interface TierLimits {
  generationsPerMonth: number
  maxDuration: number // in seconds
  qualityLevel: 'standard' | 'high' | 'ultra'
  features: string[]
}

// Experience data
export interface DreamExperience {
  id: string
  userId: string
  prompt: string
  category: DreamCategory
  categoryParams: CategoryParams
  duration: number
  createdAt: Date
  isFavorite: boolean
}

// Generation request/response
export interface GenerationRequest {
  prompt: string
}

export interface GenerationResponse {
  success: boolean
  experience?: {
    id: string
    category: DreamCategory
    params: CategoryParams
    duration: number
  }
  error?: string
}

// Audio generation parameters
export interface AudioParams {
  bpm: number
  baseFrequency: number
  harmonics: number[]
  noiseLevel: number
  reverbDecay: number
  filterFrequency: number
  attackTime: number
  releaseTime: number
  modulationDepth: number
  modulationRate: number
}

// Visual generation parameters
export interface VisualParams {
  particleCount: number
  colorPalette: string[]
  speed: number
  turbulence: number
  brightness: number
  bloom: number
  trailLength: number
  shapeType: 'circles' | 'lines' | 'stars' | 'waves' | 'clouds'
}

// Playback state
export interface PlaybackState {
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
}
