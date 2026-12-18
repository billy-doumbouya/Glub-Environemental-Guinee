// src/components/donation/DonationStatus.jsx
import { motion } from "framer-motion";
import { RotateCcw, XCircle } from "lucide-react";

export function DonationError({ message, onReset }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-8 text-center"
    >
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
        <XCircle className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="font-poppins font-bold text-xl text-gray-900 mb-2">
        Échec du paiement
      </h3>
      <p className="text-gray-500 text-sm mb-2">{message}</p>
      <p className="text-gray-400 text-xs mb-6">
        Contactez-nous : contact@clubenvironnementaldeguinee.org
      </p>
      <button
        onClick={onReset}
        className="inline-flex items-center gap-2 bg-gray-700 hover:bg-gray-800 text-white px-6 py-3 rounded-xl font-semibold text-sm transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        Réessayer
      </button>
    </motion.div>
  );
}
