// src/components/donation/DonationModal.jsx
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Leaf, Lock, Shield } from "lucide-react";
import { useDonation } from "../../hooks/useDonation";
import { DonationTiers } from "./DonationTiers";
import { DonationForm } from "./DonationForm";
import { DonationError } from "./DonationStatus";
import { DONATION_TIERS } from "../../data/donationData";

function getSummaryAmount(selectedTier, isCustom, watchCustom) {
  if (isCustom && watchCustom)
    return `${Number(watchCustom).toLocaleString("fr-FR")} XOF`;
  const tier = DONATION_TIERS.find((t) => t.id === selectedTier);
  return tier ? tier.label : null;
}

export function DonationModal({ isOpen, onClose }) {
  const {
    form,
    selectedTier,
    isCustom,
    status,
    errorMessage,
    countryCode,
    selectTier,
    enableCustom,
    updateCountryCode,
    onSubmit,
    reset,
  } = useDonation();

  const {
    register,
    control,
    formState: { errors },
    watch,
  } = form;
  const watchCustom = watch("customAmount");
  const summaryAmount = getSummaryAmount(selectedTier, isCustom, watchCustom);

  // Bloquer le scroll du body quand le modal est ouvert
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Fermer avec Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleClose = () => {
    if (status === "loading") return;
    reset();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-60 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="pointer-events-auto bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="sticky top-0 bg-linear-to-r from-green-700 to-green-900 px-6 py-5 rounded-t-3xl flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center border border-white/30">
                    <Leaf className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-poppins font-bold text-white">
                      Faire un don à l'ONG C.E.G
                    </p>
                    <p className="text-green-200 text-xs">
                      Choisissez votre moyen de paiement
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  disabled={status === "loading"}
                  className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors disabled:opacity-40"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Body */}
              <div className="px-6 py-6">
                {/* États spéciaux */}
                {status === "error" && (
                  <DonationError message={errorMessage} onReset={reset} />
                )}

                {/* Formulaire principal */}
                {(status === "idle" || status === "loading") && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onSubmit(DONATION_TIERS);
                    }}
                    noValidate
                    className="grid gap-8 p-1 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10"
                  >
                    <section>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-green-700 mb-2">
                        Soutenir nos actions
                      </p>
                      <h2 className="font-poppins font-bold text-2xl text-gray-900 mb-2">
                        Choisissez votre montant
                      </h2>
                      <p className="text-sm leading-relaxed text-gray-500 mb-6">
                        Votre contribution soutient directement les projets
                        environnementaux et les communautés en Guinée.
                      </p>
                      <DonationTiers
                        selectedTier={selectedTier}
                        isCustom={isCustom}
                        onSelectTier={selectTier}
                        onCustom={enableCustom}
                        customAmountError={errors.customAmount?.message}
                        register={register}
                      />
                    </section>

                    <section className="lg:border-l lg:border-gray-100 lg:pl-8">
                      <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-1">
                          Vos coordonnées
                        </h3>
                        <p className="text-sm text-gray-500">
                          Nous les utilisons pour le suivi de votre don.
                        </p>
                      </div>
                      <DonationForm
                        register={register}
                        control={control}
                        errors={errors}
                        countryCode={countryCode}
                        onCountryChange={updateCountryCode}
                      />

                      {errorMessage && status !== "error" && (
                        <p className="mt-5 text-red-600 text-sm bg-red-50 rounded-xl px-4 py-3 border border-red-100">
                          {errorMessage}
                        </p>
                      )}

                      <div className="mt-7 bg-green-50 rounded-2xl p-5 border border-green-100">
                        <div className="flex items-center justify-between gap-4 mb-4">
                          <span className="text-sm text-gray-600 font-medium">
                            Votre contribution
                          </span>
                          <span className="font-poppins font-bold text-green-800 text-lg text-right">
                            {summaryAmount || (
                              <span className="text-gray-400 text-sm font-normal">
                                Choisissez un montant
                              </span>
                            )}
                          </span>
                        </div>
                        <button
                          type="submit"
                          disabled={status === "loading" || !summaryAmount}
                          className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                        >
                          {status === "loading" ? (
                            <>
                              <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                              Connexion au paiement…
                            </>
                          ) : (
                            <>
                              <Shield className="w-4 h-4" />
                              Continuer vers le paiement
                            </>
                          )}
                        </button>
                      </div>

                      <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-gray-500">
                        <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-green-700" />
                        <span>
                          Votre paiement sera traité sur une page sécurisée. Les
                          moyens disponibles vous seront présentés à l’étape
                          suivante selon votre pays.
                        </span>
                      </div>
                    </section>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
