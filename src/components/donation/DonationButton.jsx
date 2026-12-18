// src/components/donation/DonationButton.jsx
//
// Bouton flottant persistant — placé à GAUCHE (le chatbot KIRA est à droite)
// Visible sur toutes les pages via MainLayout.
//
// Usage dans MainLayout.jsx :
//   import { DonationButton } from '../components/donation/DonationButton'
//   <DonationButton />

import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Heart } from 'lucide-react'

export function DonationButton() {
  const [isVisible, setIsVisible] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 7000)
    return () => clearTimeout(timer)
  }, [])

  if (!isVisible || pathname.startsWith('/don')) return null

  return (
    <Link
      to="/don"
      aria-label="Faire un don à C.E.G"
      className="fixed bottom-5 left-4 sm:left-6 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-green-800 px-4 text-sm font-semibold text-white shadow-md transition-colors hover:bg-green-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
      <span>Faire un don</span>
    </Link>
  )
}
