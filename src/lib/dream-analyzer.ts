import { DreamCategory, CategoryParams } from '@/types'
import { DREAM_CATEGORIES, CATEGORY_KEYWORDS, BLOCKED_KEYWORDS } from './dream-categories'

interface AnalysisResult {
  category: DreamCategory
  confidence: number
  params: CategoryParams
  sanitizedPrompt: string
}

/**
 * Analyzes user dream prompt and classifies it into a category
 * Uses Claude API if available, falls back to keyword matching
 */
export async function analyzeDreamPrompt(prompt: string): Promise<AnalysisResult> {
  // First, sanitize and validate the prompt
  const sanitizedPrompt = sanitizePrompt(prompt)

  if (!sanitizedPrompt) {
    throw new Error('Invalid or inappropriate prompt')
  }

  // Check for blocked content
  if (containsBlockedContent(sanitizedPrompt)) {
    throw new Error('Prompt contains inappropriate content')
  }

  // Try Claude API analysis if key is available
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const result = await analyzeWithClaude(sanitizedPrompt)
      return result
    } catch (error) {
      console.error('Claude API error, falling back to keyword matching:', error)
    }
  }

  // Fallback to keyword-based classification
  return analyzeWithKeywords(sanitizedPrompt)
}

/**
 * Sanitize user input
 */
function sanitizePrompt(prompt: string): string {
  if (!prompt || typeof prompt !== 'string') {
    return ''
  }

  // Trim and limit length
  let sanitized = prompt.trim().slice(0, 500)

  // Remove potentially harmful characters but keep accented letters
  sanitized = sanitized.replace(/[<>{}]/g, '')

  // Normalize whitespace
  sanitized = sanitized.replace(/\s+/g, ' ')

  return sanitized
}

/**
 * Check for blocked/inappropriate content
 */
function containsBlockedContent(prompt: string): boolean {
  const lowerPrompt = prompt.toLowerCase()
  return BLOCKED_KEYWORDS.some(keyword => lowerPrompt.includes(keyword))
}

/**
 * Analyze with Claude API for intelligent classification
 */
async function analyzeWithClaude(prompt: string): Promise<AnalysisResult> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-haiku-20240307',
      max_tokens: 150,
      messages: [
        {
          role: 'user',
          content: `Classify this dream desire into ONE category. Reply ONLY with the category name.

Categories:
- FLIGHT: flying, soaring, sky, clouds, lightness, floating
- LOVE: love, romance, warmth, affection, intimacy, heart
- ADVENTURE: exploration, journey, forest, discovery, mystery
- COSMIC: space, stars, universe, galaxies, future, technology
- NATURE: nature, sea, ocean, calm, peace, sunset, trees
- ENERGY: power, transformation, fire, lightning, motivation, rebirth
- SENSUAL: sensual, intimate atmosphere, passion, desire (non-explicit)

Dream desire: "${prompt}"

Category:`,
        },
      ],
    }),
  })

  if (!response.ok) {
    throw new Error('Claude API request failed')
  }

  const data = await response.json()
  const categoryText = data.content[0].text.trim().toUpperCase()

  // Extract category from response
  let category: DreamCategory = 'NATURE' // Default fallback
  const validCategories: DreamCategory[] = ['FLIGHT', 'LOVE', 'ADVENTURE', 'COSMIC', 'NATURE', 'ENERGY', 'SENSUAL']

  for (const cat of validCategories) {
    if (categoryText.includes(cat)) {
      category = cat
      break
    }
  }

  return {
    category,
    confidence: 0.85,
    params: DREAM_CATEGORIES[category],
    sanitizedPrompt: prompt,
  }
}

/**
 * Fallback keyword-based classification
 */
function analyzeWithKeywords(prompt: string): AnalysisResult {
  const lowerPrompt = prompt.toLowerCase()
  const scores: Record<DreamCategory, number> = {
    FLIGHT: 0,
    LOVE: 0,
    ADVENTURE: 0,
    COSMIC: 0,
    NATURE: 0,
    ENERGY: 0,
    SENSUAL: 0,
  }

  // Calculate scores based on keyword matches
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lowerPrompt.includes(keyword)) {
        scores[category as DreamCategory] += 1
      }
    }
  }

  // Find highest scoring category
  let maxScore = 0
  let selectedCategory: DreamCategory = 'NATURE' // Default

  for (const [category, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score
      selectedCategory = category as DreamCategory
    }
  }

  // Calculate confidence (normalized)
  const totalKeywords = Object.values(CATEGORY_KEYWORDS).flat().length
  const confidence = maxScore > 0 ? Math.min(0.9, maxScore / 5) : 0.3

  return {
    category: selectedCategory,
    confidence,
    params: DREAM_CATEGORIES[selectedCategory],
    sanitizedPrompt: prompt,
  }
}

/**
 * Generate audio parameters based on category
 */
export function generateAudioParams(params: CategoryParams) {
  const { audio, mood } = params

  return {
    bpm: audio.bpm,
    baseFrequency: audio.frequencies[0],
    harmonics: audio.frequencies.slice(1),
    noiseLevel: 0.1 * (1 - mood.intensity),
    reverbDecay: 2 + mood.mystery * 3,
    filterFrequency: 1000 + mood.warmth * 2000,
    attackTime: 0.1 + (1 - mood.intensity) * 0.3,
    releaseTime: 0.5 + mood.mystery * 1,
    modulationDepth: 10 + mood.intensity * 20,
    modulationRate: 0.1 + mood.mystery * 0.3,
  }
}

/**
 * Generate visual parameters based on category
 */
export function generateVisualParams(params: CategoryParams) {
  const { visual, mood } = params

  return {
    particleCount: 100 + Math.floor(mood.intensity * 200),
    colorPalette: visual.colors,
    speed: 0.5 + mood.intensity * 1.5,
    turbulence: mood.mystery * 0.8,
    brightness: 0.6 + mood.warmth * 0.4,
    bloom: 0.3 + mood.warmth * 0.5,
    trailLength: 0.3 + mood.mystery * 0.5,
    shapeType: getShapeType(params.category),
  }
}

function getShapeType(category: DreamCategory): 'circles' | 'lines' | 'stars' | 'waves' | 'clouds' {
  const shapeMap: Record<DreamCategory, 'circles' | 'lines' | 'stars' | 'waves' | 'clouds'> = {
    FLIGHT: 'clouds',
    LOVE: 'circles',
    ADVENTURE: 'lines',
    COSMIC: 'stars',
    NATURE: 'waves',
    ENERGY: 'lines',
    SENSUAL: 'waves',
  }
  return shapeMap[category]
}
