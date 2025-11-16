'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAudioEngine } from '@/hooks/use-audio-engine'
import { useVisualEngine } from '@/hooks/use-visual-engine'
import { CategoryParams } from '@/types'

interface ExperienceViewerProps {
  params: CategoryParams & {
    audio: any
    visual: any
  }
  duration: number
  onComplete: () => void
  onExit: () => void
}

export function ExperienceViewer({
  params,
  duration,
  onComplete,
  onExit,
}: ExperienceViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const [showControls, setShowControls] = useState(true)
  const [isStarted, setIsStarted] = useState(false)
  const [progress, setProgress] = useState(0)

  const audioEngine = useAudioEngine()
  const visualEngine = useVisualEngine()

  // Hide controls after inactivity
  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current)
    }
    setShowControls(true)
    controlsTimeoutRef.current = setTimeout(() => {
      if (isStarted) {
        setShowControls(false)
      }
    }, 3000)
  }, [isStarted])

  // Initialize engines
  useEffect(() => {
    const initializeEngines = async () => {
      if (!canvasRef.current) return

      try {
        await audioEngine.initialize(params.audio)
        visualEngine.initialize(canvasRef.current, params.visual)
      } catch (error) {
        console.error('Failed to initialize engines:', error)
      }
    }

    initializeEngines()

    return () => {
      audioEngine.dispose()
      visualEngine.dispose()
    }
  }, [params])

  // Enter fullscreen
  useEffect(() => {
    const enterFullscreen = async () => {
      if (containerRef.current) {
        try {
          await containerRef.current.requestFullscreen()
        } catch (error) {
          console.log('Fullscreen not supported or denied')
        }
      }
    }

    enterFullscreen()

    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      }
    }
  }, [])

  // Handle mouse/touch movement for controls
  useEffect(() => {
    const handleActivity = () => resetControlsTimeout()

    window.addEventListener('mousemove', handleActivity)
    window.addEventListener('touchstart', handleActivity)

    return () => {
      window.removeEventListener('mousemove', handleActivity)
      window.removeEventListener('touchstart', handleActivity)
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
    }
  }, [resetControlsTimeout])

  // Update progress
  useEffect(() => {
    if (!isStarted) return

    const interval = setInterval(() => {
      setProgress(audioEngine.currentTime / duration)

      if (audioEngine.currentTime >= duration) {
        handleComplete()
      }
    }, 100)

    return () => clearInterval(interval)
  }, [isStarted, audioEngine.currentTime, duration])

  const handleStart = async () => {
    setIsStarted(true)
    resetControlsTimeout()
    audioEngine.play(duration)
    visualEngine.start()
  }

  const handleComplete = () => {
    audioEngine.stop()
    visualEngine.stop()
    onComplete()
  }

  const handleExit = () => {
    audioEngine.stop()
    visualEngine.stop()
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    }
    onExit()
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseFloat(e.target.value)
    audioEngine.setVolume(volume)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div
      ref={containerRef}
      className="experience-fullscreen"
      onClick={resetControlsTimeout}
    >
      {/* Canvas for visuals */}
      <canvas ref={canvasRef} className="experience-canvas" />

      {/* Start overlay */}
      <AnimatePresence>
        {!isStarted && audioEngine.isLoaded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black/80 z-10"
          >
            <div className="text-center">
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-3xl font-display mb-4 gradient-text"
              >
                {params.name}
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-gray-400 mb-8 max-w-md"
              >
                {params.description}
              </motion.p>
              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStart}
                className="dream-button text-lg animate-glow"
              >
                Begin Experience
              </motion.button>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-gray-500 text-sm mt-4"
              >
                Duration: {formatTime(duration)}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state */}
      {!audioEngine.isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-dream-500/30 border-t-dream-500 rounded-full animate-spin mb-4 mx-auto" />
            <p className="text-gray-400">Preparing your experience...</p>
          </div>
        </div>
      )}

      {/* Controls overlay */}
      <div
        className={`absolute inset-x-0 bottom-0 p-6 transition-opacity duration-500 ${
          showControls && isStarted ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-3xl mx-auto glass-effect p-4">
          {/* Progress bar */}
          <div className="mb-4">
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-dream-600 to-dream-400"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-sm text-gray-400 mt-1">
              <span>{formatTime(audioEngine.currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleExit}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
            >
              Exit
            </button>

            <div className="flex items-center space-x-4">
              <span className="text-gray-400 text-sm">Volume</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={audioEngine.volume}
                onChange={handleVolumeChange}
                className="w-32 accent-dream-500"
              />
            </div>

            <div className="text-sm text-gray-400">
              {params.name}
            </div>
          </div>
        </div>
      </div>

      {/* Category indicator */}
      <AnimatePresence>
        {isStarted && showControls && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-6 left-1/2 -translate-x-1/2 glass-effect px-4 py-2"
          >
            <span className="text-sm text-gray-300">{params.name}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
