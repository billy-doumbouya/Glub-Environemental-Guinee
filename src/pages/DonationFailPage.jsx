// src/pages/DonationFailPage.jsx
// Le retour d'annulation doit être confirmé avant affichage.

import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, XCircle, RotateCcw, Home, Phone, Mail } from 'lucide-react'
import { SEO } from '../seo/SEO'
import { MainLayout } from '../layouts/MainLayout'
import { staggerContainer, fadeUp } from '../animations/variants'
import { organization } from '../data/organization'
import { usePaymentVerification } from '../hooks/usePaymentVerification'

export default function DonationFailPage() {
  const [params] = useSearchParams()

  const transactionId = params.get('reference') || params.get('transaction_id') || params.get('ref') || null
  const { payment, isLoading, error } = usePaymentVerification(transactionId)
  const isPaid = payment?.status === 'completed'
  const isPending = ['pending_checkout', 'pending', 'initiated', 'awaiting_otp', 'processing'].includes(payment?.status)
  const errorMessage = isPaid
    ? 'Le paiement a été confirmé.'
    : isPending || isLoading
      ? 'Le statut est encore en cours de confirmation. Consultez à nouveau cette page dans quelques instants.'
      : error || 'Le paiement n’a pas pu être confirmé.'

  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <>
      <SEO
        title="Paiement échoué"
        description="Le paiement n'a pas pu être traité. Vous pouvez réessayer votre don à l'ONG C.E.G."
      />
      <MainLayout>
        <section className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center py-24">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 w-full">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="text-center"
            >
              {/* Icône échec */}
              <motion.div variants={fadeUp} className="mb-8">
                <div className={`w-24 h-24 ${isPaid ? 'bg-green-100' : isPending || isLoading ? 'bg-amber-100' : 'bg-red-100'} rounded-full flex items-center justify-center mx-auto`}>
                  {isPaid ? <CheckCircle className="w-12 h-12 text-green-600" /> : <XCircle className={`w-12 h-12 ${isPending || isLoading ? 'text-amber-600' : 'text-red-500'}`} />}
                </div>
              </motion.div>

              <motion.h1 variants={fadeUp} className="font-poppins font-black text-4xl text-gray-900 mb-3">
                {isPaid ? 'Paiement confirmé' : isPending || isLoading ? 'Paiement en vérification' : 'Paiement non confirmé'}
              </motion.h1>

              <motion.p variants={fadeUp} className={`${isPaid ? 'text-green-700' : isPending || isLoading ? 'text-amber-700' : 'text-red-500'} font-medium text-lg mb-8`}>
                {errorMessage}
              </motion.p>

              {/* Explication */}
              {!isPaid && (
              <motion.div
                variants={fadeUp}
                className="bg-white rounded-3xl p-8 shadow-sm border border-red-100 mb-8 text-left"
              >
                <p className="font-semibold text-gray-900 mb-4">
                  {isPending || isLoading ? 'Vérification en cours' : "Que s'est-il passé ?"}
                </p>
                <ul className="space-y-3 text-sm text-gray-600">
                  {(isPending || isLoading ? [
                    'La confirmation de l’opérateur peut prendre quelques instants.',
                    'Actualisez cette page pour consulter le statut le plus récent.',
                  ] : [
                    'Le moyen de paiement choisi n’a pas confirmé le règlement.',
                    'Le délai de confirmation du paiement a peut-être expiré.',
                    'Vous avez annulé la transaction',
                  ]).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-red-400 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
              )}

              {/* Transaction ref si dispo */}
              {transactionId && (
                <motion.div
                  variants={fadeUp}
                  className="bg-gray-50 rounded-2xl px-6 py-4 mb-8 border border-gray-100"
                >
                  <p className="text-xs text-gray-400 mb-1">Référence de la tentative</p>
                  <p className="font-mono font-bold text-gray-700">{transactionId}</p>
                </motion.div>
              )}

              {/* CTAs */}
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
                <Link
                  to="/don?open=1"
                  className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 hover:scale-105 shadow-lg"
                >
                  <RotateCcw className="w-5 h-5" />
                  {isPaid ? 'Faire un autre don' : 'Réessayer le don'}
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 px-8 py-4 rounded-2xl font-semibold border-2 border-gray-200 hover:border-gray-300 transition-all duration-200"
                >
                  <Home className="w-5 h-5" />
                  Retour à l'accueil
                </Link>
              </motion.div>

              {/* Contact support */}
              <motion.div
                variants={fadeUp}
                className="bg-green-50 rounded-2xl p-6 border border-green-100"
              >
                <p className="text-gray-700 text-sm font-semibold mb-4">
                  Le problème persiste ? Contactez-nous directement :
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href={`tel:${organization.phones[0]}`}
                    className="inline-flex items-center gap-2 bg-white text-green-700 px-5 py-2.5 rounded-xl text-sm font-semibold border border-green-200 hover:bg-green-50 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    {organization.phones[0]}
                  </a>
                  <a
                    href={`mailto:${organization.email}`}
                    className="inline-flex items-center gap-2 bg-white text-green-700 px-5 py-2.5 rounded-xl text-sm font-semibold border border-green-200 hover:bg-green-50 transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    Email
                  </a>
                </div>
              </motion.div>

            </motion.div>
          </div>
        </section>
      </MainLayout>
    </>
  )
}
