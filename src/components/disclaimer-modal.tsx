'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface DisclaimerModalProps {
  isOpen: boolean
  onAccept: () => void
}

export function DisclaimerModal({ isOpen, onAccept }: DisclaimerModalProps) {
  const [accepted, setAccepted] = useState(false)

  const handleAccept = () => {
    if (accepted) {
      onAccept()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="dream-card max-w-2xl w-full max-h-[80vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-display font-bold mb-4 gradient-text">
              Important Disclaimer
            </h2>

            <div className="prose prose-invert prose-sm max-w-none mb-6">
              <p className="text-gray-300 leading-relaxed">
                <strong>DreamSeed</strong> is a relaxation and pre-sleep imaginative
                stimulation platform. By using this service, you acknowledge and agree
                to the following:
              </p>

              <ul className="text-gray-400 space-y-3 mt-4">
                <li>
                  <strong className="text-gray-300">Not a Medical Device:</strong> DreamSeed
                  is not a medical device and should not be used as a substitute for
                  professional medical advice, diagnosis, or treatment.
                </li>
                <li>
                  <strong className="text-gray-300">No Dream Guarantees:</strong> We do not
                  guarantee the ability to influence the content of your dreams. Results
                  vary significantly between individuals.
                </li>
                <li>
                  <strong className="text-gray-300">For Relaxation Only:</strong> This tool
                  is designed solely for relaxation and creative stimulation purposes.
                </li>
                <li>
                  <strong className="text-gray-300">Safety Warning:</strong> Do not use
                  DreamSeed while driving, operating machinery, or performing any activity
                  that requires full attention.
                </li>
                <li>
                  <strong className="text-gray-300">Medical Conditions:</strong> If you have
                  sleep disorders, epilepsy, or any medical conditions that could be affected
                  by audio-visual stimulation, please consult a healthcare professional
                  before use.
                </li>
                <li>
                  <strong className="text-gray-300">Age Restriction:</strong> Users must be
                  18 years or older to use this service.
                </li>
              </ul>

              <p className="text-gray-400 mt-4">
                By checking the box below and clicking "I Accept", you confirm that you
                have read, understood, and agree to these terms.
              </p>
            </div>

            <div className="space-y-4">
              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-gray-600 bg-cosmic-800 text-dream-500 focus:ring-dream-500"
                />
                <span className="text-sm text-gray-300">
                  I have read and understood the disclaimer. I am 18 years or older and
                  agree to use DreamSeed responsibly as a relaxation tool only.
                </span>
              </label>

              <button
                onClick={handleAccept}
                disabled={!accepted}
                className="dream-button w-full"
              >
                I Accept
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
