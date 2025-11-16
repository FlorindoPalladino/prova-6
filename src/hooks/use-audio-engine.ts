'use client'

import { useRef, useCallback, useState } from 'react'
import * as Tone from 'tone'
import { AudioParams } from '@/types'

interface AudioEngineState {
  isPlaying: boolean
  isLoaded: boolean
  currentTime: number
  volume: number
}

export function useAudioEngine() {
  const [state, setState] = useState<AudioEngineState>({
    isPlaying: false,
    isLoaded: false,
    currentTime: 0,
    volume: 0.7,
  })

  const synthsRef = useRef<any[]>([])
  const noiseRef = useRef<Tone.Noise | null>(null)
  const reverbRef = useRef<Tone.Reverb | null>(null)
  const filterRef = useRef<Tone.Filter | null>(null)
  const gainRef = useRef<Tone.Gain | null>(null)
  const lfoRef = useRef<Tone.LFO | null>(null)
  const transportRef = useRef<any>(null)
  const timeUpdateIntervalRef = useRef<NodeJS.Timeout | null>(null)

  /**
   * Initialize the audio engine with given parameters
   */
  const initialize = useCallback(async (params: AudioParams) => {
    try {
      // Start Tone.js context
      await Tone.start()

      // Clean up any existing instances
      dispose()

      // Create master gain
      gainRef.current = new Tone.Gain(state.volume).toDestination()

      // Create reverb
      reverbRef.current = new Tone.Reverb({
        decay: params.reverbDecay,
        wet: 0.3,
      }).connect(gainRef.current)

      // Create filter
      filterRef.current = new Tone.Filter({
        frequency: params.filterFrequency,
        type: 'lowpass',
        rolloff: -12,
      }).connect(reverbRef.current)

      // Create LFO for modulation
      lfoRef.current = new Tone.LFO({
        frequency: params.modulationRate,
        min: params.baseFrequency - params.modulationDepth,
        max: params.baseFrequency + params.modulationDepth,
      }).start()

      // Create main synth (pad-like)
      const mainSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: {
          type: 'sine',
        },
        envelope: {
          attack: params.attackTime,
          decay: 0.3,
          sustain: 0.8,
          release: params.releaseTime,
        },
        volume: -12,
      }).connect(filterRef.current)

      // Connect LFO to filter frequency for movement
      lfoRef.current.connect(filterRef.current.frequency)

      // Create ambient noise layer
      noiseRef.current = new Tone.Noise({
        type: 'pink',
        volume: -30 + params.noiseLevel * -10,
      }).connect(filterRef.current)

      // Create harmonic synths
      const harmonicSynths = params.harmonics.map((freq) => {
        const synth = new Tone.Synth({
          oscillator: {
            type: 'triangle',
          },
          envelope: {
            attack: params.attackTime * 1.5,
            decay: 0.5,
            sustain: 0.6,
            release: params.releaseTime * 1.2,
          },
          volume: -18,
        }).connect(filterRef.current)

        return { synth, freq }
      })

      synthsRef.current = [
        { synth: mainSynth, freq: params.baseFrequency },
        ...harmonicSynths,
      ]

      // Set BPM
      Tone.getTransport().bpm.value = params.bpm

      setState((prev) => ({ ...prev, isLoaded: true }))
    } catch (error) {
      console.error('Audio engine initialization error:', error)
      throw error
    }
  }, [state.volume])

  /**
   * Start playing the audio
   */
  const play = useCallback((duration: number) => {
    if (!state.isLoaded || synthsRef.current.length === 0) {
      console.error('Audio engine not initialized')
      return
    }

    // Start noise layer
    noiseRef.current?.start()

    // Schedule chord progressions
    const transport = Tone.getTransport()
    const chordDuration = 8 // seconds per chord
    const numChords = Math.ceil(duration / chordDuration)

    // Create evolving chord progression
    const baseNote = synthsRef.current[0].freq

    for (let i = 0; i < numChords; i++) {
      const time = i * chordDuration
      const variation = (i % 4) * 2 // Slight variation in semitones

      transport.schedule((t) => {
        // Play base frequency with slight variation
        const freq = baseNote * Math.pow(2, variation / 12)
        synthsRef.current[0]?.synth.triggerAttackRelease(
          freq,
          chordDuration - 0.5,
          t,
          0.3
        )

        // Play harmonics with delays
        synthsRef.current.slice(1).forEach((item, idx) => {
          const delay = idx * 0.3
          const harmFreq = item.freq * Math.pow(2, (variation % 3) / 12)
          item.synth.triggerAttackRelease(
            harmFreq,
            chordDuration - 1,
            t + delay,
            0.2
          )
        })
      }, time)
    }

    // Start transport
    transport.start()

    // Update time state
    timeUpdateIntervalRef.current = setInterval(() => {
      setState((prev) => ({
        ...prev,
        currentTime: transport.seconds,
      }))
    }, 100)

    // Schedule stop
    transport.schedule(() => {
      stop()
    }, duration)

    setState((prev) => ({ ...prev, isPlaying: true, currentTime: 0 }))
  }, [state.isLoaded])

  /**
   * Stop audio playback
   */
  const stop = useCallback(() => {
    const transport = Tone.getTransport()
    transport.stop()
    transport.cancel()

    noiseRef.current?.stop()

    // Fade out all synths
    synthsRef.current.forEach((item) => {
      item.synth.releaseAll()
    })

    if (timeUpdateIntervalRef.current) {
      clearInterval(timeUpdateIntervalRef.current)
      timeUpdateIntervalRef.current = null
    }

    setState((prev) => ({ ...prev, isPlaying: false }))
  }, [])

  /**
   * Set volume (0-1)
   */
  const setVolume = useCallback((volume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, volume))
    if (gainRef.current) {
      gainRef.current.gain.value = clampedVolume
    }
    setState((prev) => ({ ...prev, volume: clampedVolume }))
  }, [])

  /**
   * Clean up audio resources
   */
  const dispose = useCallback(() => {
    stop()

    synthsRef.current.forEach((item) => {
      item.synth.dispose()
    })
    synthsRef.current = []

    noiseRef.current?.dispose()
    noiseRef.current = null

    reverbRef.current?.dispose()
    reverbRef.current = null

    filterRef.current?.dispose()
    filterRef.current = null

    gainRef.current?.dispose()
    gainRef.current = null

    lfoRef.current?.dispose()
    lfoRef.current = null

    setState({
      isPlaying: false,
      isLoaded: false,
      currentTime: 0,
      volume: 0.7,
    })
  }, [stop])

  return {
    ...state,
    initialize,
    play,
    stop,
    setVolume,
    dispose,
  }
}
