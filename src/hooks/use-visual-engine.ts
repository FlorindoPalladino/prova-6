'use client'

import { useRef, useCallback, useEffect } from 'react'
import { VisualParams } from '@/types'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  alpha: number
  life: number
  maxLife: number
}

export function useVisualEngine() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const animationFrameRef = useRef<number | null>(null)
  const paramsRef = useRef<VisualParams | null>(null)
  const timeRef = useRef(0)
  const isRunningRef = useRef(false)

  /**
   * Initialize the visual engine
   */
  const initialize = useCallback((canvas: HTMLCanvasElement, params: VisualParams) => {
    canvasRef.current = canvas
    ctxRef.current = canvas.getContext('2d', { alpha: false })
    paramsRef.current = params

    // Set canvas size to window size
    resizeCanvas()

    // Initialize particles
    initializeParticles(params)

    // Handle window resize
    window.addEventListener('resize', resizeCanvas)
  }, [])

  const resizeCanvas = useCallback(() => {
    if (!canvasRef.current) return
    canvasRef.current.width = window.innerWidth
    canvasRef.current.height = window.innerHeight
  }, [])

  const initializeParticles = useCallback((params: VisualParams) => {
    particlesRef.current = []
    for (let i = 0; i < params.particleCount; i++) {
      particlesRef.current.push(createParticle(params))
    }
  }, [])

  const createParticle = (params: VisualParams): Particle => {
    const canvas = canvasRef.current!
    const color = params.colorPalette[Math.floor(Math.random() * params.colorPalette.length)]
    const maxLife = 300 + Math.random() * 300

    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * params.speed,
      vy: (Math.random() - 0.5) * params.speed,
      size: 2 + Math.random() * 8,
      color,
      alpha: 0.1 + Math.random() * 0.5,
      life: Math.random() * maxLife,
      maxLife,
    }
  }

  /**
   * Start the animation loop
   */
  const start = useCallback(() => {
    if (isRunningRef.current) return
    isRunningRef.current = true
    timeRef.current = 0
    animate()
  }, [])

  /**
   * Stop the animation
   */
  const stop = useCallback(() => {
    isRunningRef.current = false
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
  }, [])

  /**
   * Main animation loop
   */
  const animate = useCallback(() => {
    if (!isRunningRef.current || !ctxRef.current || !canvasRef.current || !paramsRef.current) {
      return
    }

    const ctx = ctxRef.current
    const canvas = canvasRef.current
    const params = paramsRef.current

    // Clear with trail effect
    ctx.fillStyle = `rgba(10, 10, 26, ${1 - params.trailLength})`
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Update time
    timeRef.current += 0.016 // ~60fps

    // Draw based on shape type
    switch (params.shapeType) {
      case 'circles':
        drawCircles(ctx, canvas, params)
        break
      case 'stars':
        drawStars(ctx, canvas, params)
        break
      case 'waves':
        drawWaves(ctx, canvas, params)
        break
      case 'lines':
        drawLines(ctx, canvas, params)
        break
      case 'clouds':
        drawClouds(ctx, canvas, params)
        break
    }

    // Draw particles
    updateAndDrawParticles(ctx, canvas, params)

    // Apply bloom effect
    if (params.bloom > 0.3) {
      ctx.globalCompositeOperation = 'screen'
      ctx.filter = `blur(${params.bloom * 20}px)`
      ctx.globalAlpha = params.bloom * 0.3
      ctx.drawImage(canvas, 0, 0)
      ctx.filter = 'none'
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    animationFrameRef.current = requestAnimationFrame(animate)
  }, [])

  const updateAndDrawParticles = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    params: VisualParams
  ) => {
    particlesRef.current.forEach((particle, index) => {
      // Update position with turbulence
      const turbulenceX = Math.sin(timeRef.current + particle.x * 0.01) * params.turbulence
      const turbulenceY = Math.cos(timeRef.current + particle.y * 0.01) * params.turbulence

      particle.x += particle.vx + turbulenceX
      particle.y += particle.vy + turbulenceY
      particle.life++

      // Wrap around edges
      if (particle.x < 0) particle.x = canvas.width
      if (particle.x > canvas.width) particle.x = 0
      if (particle.y < 0) particle.y = canvas.height
      if (particle.y > canvas.height) particle.y = 0

      // Fade based on life
      const lifeRatio = particle.life / particle.maxLife
      const currentAlpha = particle.alpha * (1 - Math.abs(lifeRatio - 0.5) * 2)

      // Reset particle if life exceeded
      if (particle.life > particle.maxLife) {
        particlesRef.current[index] = createParticle(params)
        return
      }

      // Draw particle
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size * params.brightness, 0, Math.PI * 2)
      ctx.fillStyle = particle.color
      ctx.globalAlpha = currentAlpha
      ctx.fill()
      ctx.globalAlpha = 1
    })
  }

  const drawCircles = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    params: VisualParams
  ) => {
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2

    for (let i = 0; i < 5; i++) {
      const radius = 100 + i * 80 + Math.sin(timeRef.current * 0.5 + i) * 30
      const color = params.colorPalette[i % params.colorPalette.length]

      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.3
      ctx.stroke()
      ctx.globalAlpha = 1
    }
  }

  const drawStars = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    params: VisualParams
  ) => {
    // Create starfield effect
    const numStars = 50
    for (let i = 0; i < numStars; i++) {
      const x = (Math.sin(i * 0.5 + timeRef.current * 0.1) * 0.5 + 0.5) * canvas.width
      const y = (Math.cos(i * 0.7 + timeRef.current * 0.1) * 0.5 + 0.5) * canvas.height
      const size = 1 + Math.sin(timeRef.current * 2 + i) * 2
      const color = params.colorPalette[i % params.colorPalette.length]

      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.globalAlpha = 0.6 + Math.sin(timeRef.current * 3 + i) * 0.4
      ctx.fill()
      ctx.globalAlpha = 1
    }
  }

  const drawWaves = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    params: VisualParams
  ) => {
    const numWaves = 5
    for (let w = 0; w < numWaves; w++) {
      ctx.beginPath()
      const yOffset = (canvas.height / (numWaves + 1)) * (w + 1)

      for (let x = 0; x <= canvas.width; x += 5) {
        const y = yOffset + Math.sin(x * 0.01 + timeRef.current * params.speed + w) * 50
        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }

      const color = params.colorPalette[w % params.colorPalette.length]
      ctx.strokeStyle = color
      ctx.lineWidth = 3
      ctx.globalAlpha = 0.4
      ctx.stroke()
      ctx.globalAlpha = 1
    }
  }

  const drawLines = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    params: VisualParams
  ) => {
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const numLines = 20

    for (let i = 0; i < numLines; i++) {
      const angle = (i / numLines) * Math.PI * 2 + timeRef.current * 0.2
      const length = 200 + Math.sin(timeRef.current + i) * 100

      const endX = centerX + Math.cos(angle) * length
      const endY = centerY + Math.sin(angle) * length

      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(endX, endY)

      const color = params.colorPalette[i % params.colorPalette.length]
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.5
      ctx.stroke()
      ctx.globalAlpha = 1
    }
  }

  const drawClouds = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    params: VisualParams
  ) => {
    const numClouds = 8
    for (let i = 0; i < numClouds; i++) {
      const x = ((timeRef.current * 20 * params.speed + i * 200) % (canvas.width + 400)) - 200
      const y = 100 + i * 80 + Math.sin(timeRef.current * 0.3 + i) * 20

      // Draw cloud as multiple overlapping circles
      const color = params.colorPalette[i % params.colorPalette.length]
      ctx.fillStyle = color
      ctx.globalAlpha = 0.15

      for (let j = 0; j < 5; j++) {
        const offsetX = Math.cos(j * 1.2) * 40
        const offsetY = Math.sin(j * 0.8) * 20
        const radius = 30 + Math.sin(j) * 10

        ctx.beginPath()
        ctx.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
  }

  /**
   * Clean up resources
   */
  const dispose = useCallback(() => {
    stop()
    window.removeEventListener('resize', resizeCanvas)
    particlesRef.current = []
    canvasRef.current = null
    ctxRef.current = null
    paramsRef.current = null
  }, [stop, resizeCanvas])

  useEffect(() => {
    return () => {
      dispose()
    }
  }, [dispose])

  return {
    initialize,
    start,
    stop,
    dispose,
  }
}
