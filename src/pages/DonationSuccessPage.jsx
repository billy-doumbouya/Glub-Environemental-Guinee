// src/pages/DonationSuccessPage.jsx
// Le retour contient la référence utilisée à la création du paiement.

import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle,
  Home,
  Heart,
  LoaderCircle,
  Share2,
  XCircle,
} from "lucide-react";
import { SEO } from "../seo/SEO";
import { MainLayout } from "../layouts/MainLayout";
import { staggerContainer, fadeUp } from "../animations/variants";
import { usePaymentVerification } from "../hooks/usePaymentVerification";

function formatXOF(amount) {
  if (!amount) return null;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export default function DonationSuccessPage() {
  const [params] = useSearchParams();

  const transactionId =
    params.get("reference") || params.get("transaction_id") || params.get("ref");
  const { payment, isLoading, error } = usePaymentVerification(transactionId);
  const isPaid =
    payment?.status === "completed" &&
    payment.currency === "XOF" &&
    Number.isSafeInteger(Number(payment.amount));
  const isPending = [
    "pending_checkout",
    "pending",
    "initiated",
    "awaiting_otp",
    "processing",
  ].includes(payment?.status);

  // Scroll top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const shareText = `Je viens de soutenir l'ONG Club Environnemental de Guinée (C.E.G). Rejoignez-moi pour protéger l'environnement guinéen !`;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "Don C.E.G",
        text: shareText,
        url: window.location.origin + "/don",
      });
    } else {
      navigator.clipboard?.writeText(shareText);
    }
  };

  return (
    <>
      <SEO
        title={isPaid ? "Don reçu — Merci !" : "Vérification du don"}
        description="Consultez le statut de votre contribution à l'ONG C.E.G."
      />
      <MainLayout>
        <section className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center py-24">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 w-full">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="text-center"
            >
              {/* Icône succès animée */}
              <motion.div variants={fadeUp} className="mb-8">
                <div className="relative inline-block">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    {isPaid ? (
                      <CheckCircle className="w-12 h-12 text-green-600" />
                    ) : isLoading || isPending ? (
                      <LoaderCircle className="w-12 h-12 text-amber-600 animate-spin" />
                    ) : (
                      <XCircle className="w-12 h-12 text-red-500" />
                    )}
                  </div>
                  {/* Rings animés */}
                  {[1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="absolute inset-0 rounded-full border-2 border-green-400"
                      animate={{ scale: [1, 1.6 + i * 0.3], opacity: [0.6, 0] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.4,
                        ease: "easeOut",
                      }}
                    />
                  ))}
                </div>
              </motion.div>

              {/* Titre */}
              <motion.h1
                variants={fadeUp}
                className="font-poppins font-black text-4xl text-gray-900 mb-3"
              >
                {isPaid
                  ? "Merci pour votre don !"
                  : isLoading || isPending
                    ? "Nous vérifions votre paiement"
                    : "Paiement non confirmé"}
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="text-green-600 font-semibold text-lg mb-6"
              >
                {isPaid
                  ? "Votre paiement a bien été confirmé."
                  : isLoading || isPending
                    ? "La confirmation peut prendre quelques instants."
                    : error || "Nous n'avons pas reçu de confirmation de paiement."}
              </motion.p>

              {/* Montant */}
              {isPaid && payment.amount && (
                <motion.div
                  variants={fadeUp}
                  className="inline-block bg-green-600 text-white px-8 py-4 rounded-2xl mb-8 shadow-lg shadow-green-200"
                >
                  <p className="text-green-200 text-xs uppercase tracking-wider mb-1">
                    Montant du don
                  </p>
                  <p className="font-poppins font-black text-3xl">
                    {formatXOF(payment.amount)}
                  </p>
                </motion.div>
              )}

              {/* Message impact */}
              <motion.div
                variants={fadeUp}
                className="bg-white rounded-3xl p-8 shadow-sm border border-green-100 mb-8 text-left"
              >
                <p className="text-gray-700 leading-relaxed mb-4">
                  {isPaid
                    ? "Votre générosité contribue directement à la préservation de l'environnement guinéen. Grâce à vous, l'ONG C.E.G peut continuer ses actions de reboisement, de formation communautaire et d'amélioration des conditions de vie en Guinée."
                    : "La page de retour ne suffit pas à confirmer un paiement. Nous vérifions son statut avant de confirmer votre don. Vous pouvez réessayer si le paiement n'a pas abouti."}
                </p>
                {isPaid && <div className="flex flex-wrap gap-3">
                  {[
                    "🌳 Reboisement",
                    "👩 Leadership féminin",
                    "💧 Accès à l'eau",
                    "📚 Formation",
                  ].map((item) => (
                    <span
                      key={item}
                      className="bg-green-50 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-green-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>}
              </motion.div>

              {/* Référence transaction */}
              {transactionId && (
                <motion.div
                  variants={fadeUp}
                  className="bg-gray-50 rounded-2xl px-6 py-4 mb-8 border border-gray-100"
                >
                  <p className="text-xs text-gray-400 mb-1">
                    Référence de transaction
                  </p>
                  <p className="font-mono font-bold text-gray-700">
                    {transactionId}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Conservez cette référence pour vos archives
                  </p>
                </motion.div>
              )}

              {/* CTAs */}
              <motion.div
                variants={fadeUp}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 hover:scale-105 shadow-lg"
                >
                  <Home className="w-5 h-5" />
                  Retour à l'accueil
                </Link>
                {isPaid && (
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 bg-white hover:bg-green-50 text-green-700 px-8 py-4 rounded-2xl font-semibold border-2 border-green-200 hover:border-green-400 transition-all duration-200"
                  >
                    <Share2 className="w-5 h-5" />
                    Partager
                  </button>
                )}
              </motion.div>

              {/* Relancer don */}
              <motion.div variants={fadeUp} className="mt-8">
                <Link
                  to="/don?open=1"
                  className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 text-sm font-semibold"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  Faire un nouveau don
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </MainLayout>
    </>
  );
}
