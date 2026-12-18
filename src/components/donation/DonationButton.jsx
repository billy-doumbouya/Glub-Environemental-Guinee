// src/components/donation/DonationButton.jsx
//
// Bouton flottant persistant — placé à GAUCHE (le chatbot KIRA est à droite)
// Visible sur toutes les pages via MainLayout.
//
// Usage dans MainLayout.jsx :
//   import { DonationButton } from '../components/donation/DonationButton'
//   <DonationButton />

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart } from 'lucide-react'
import { DonationModal } from './DonationModal'

export function DonationButton() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Floating button — bottom LEFT */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.2, duration: 0.5 }}
        className="fixed bottom-5 left-4 sm:left-6 z-40"
      >
        <div className="relative group">
          {/* Tooltip */}
          <AnimatePresence>
            {!isOpen && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-xs font-medium px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              >
                Faire un don 💚
              </motion.span>
            )}
          </AnimatePresence>

          <motion.button
            onClick={() => setIsOpen(true)}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Faire un don à C.E.G"
            className="h-14 min-w-14 px-4 bg-rose-700 hover:bg-rose-800 rounded-full shadow-lg shadow-rose-900/20 flex items-center justify-center gap-2.5 text-white border border-rose-600 transition-colors relative"
          >
            <Heart className="w-5 h-5 text-white fill-white shrink-0" />
            <span className="text-sm font-semibold whitespace-nowrap">
              Faire un don
            </span>

            {/* Pulse ring */}
            <motion.span
              className="absolute inset-0 rounded-full border border-rose-300 pointer-events-none"
              animate={{ scale: [1, 1.3, 1], opacity: [0.7, 0, 0.7] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.button>
        </div>
      </motion.div>

      {/* Modal */}
      <DonationModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}
