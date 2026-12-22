// src/components/chatbot/TypingIndicator.jsx
import { motion } from 'framer-motion'
import { AssistantPortrait } from './AssistantPortrait'

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2 }}
      className="flex gap-2.5 items-end"
    >
      {/* Avatar */}
      <div className="w-8 h-8 rounded-xl overflow-hidden shrink-0 shadow-md">
        <AssistantPortrait className="w-full h-full" />
      </div>

      {/* Dots bubble */}
      <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-sm flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-2 h-2 bg-green-500 rounded-full block"
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              delay: i * 0.15,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </motion.div>
  )
}
