// src/hooks/useDonation.js
import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { isValidPhoneNumber } from "libphonenumber-js";

import { MIN_AMOUNT } from "../data/donationData";
import {
  generateIdempotencyKey,
  generateTransactionId,
  initiatePayment,
} from "../services/geniusPayService"; // ← nom mis à jour
import api from "../../api/axios";

const schema = yup.object({
  donorName: yup
    .string()
    .min(2, "Nom trop court")
    .required("Le nom est requis"),
  donorEmail: yup
    .string()
    .email("Email invalide")
    .required("L'email est requis"),
  phone: yup
    .string()
    .transform((value) => value?.trim() || undefined)
    .test(
      "international-phone",
      "Numéro de téléphone invalide",
      (value) =>
        !value || /^\+\d{1,3}$/.test(value) || isValidPhoneNumber(value),
    )
    .notRequired(),
  customAmount: yup
    .number()
    .nullable()
    .transform((v) => (isNaN(v) ? null : v))
    .when("$isCustom", {
      is: true,
      then: (s) =>
        s
          .integer("Le montant doit être un nombre entier")
          .min(MIN_AMOUNT, `Minimum ${MIN_AMOUNT.toLocaleString("fr-FR")} XOF`)
          .required("Veuillez saisir un montant"),
    }),
});

export function useDonation() {
  const [selectedTier, setSelectedTier] = useState(null);
  const [isCustom, setIsCustom] = useState(false);
  const [status, setStatus] = useState("idle");
  const [transactionId, setTransactionId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [countryCode, setCountryCode] = useState("GN");

  const form = useForm({
    resolver: yupResolver(schema),
    context: { isCustom },
    mode: "onChange",
  });

  const selectTier = useCallback(
    (tier) => {
      setSelectedTier(tier.id);
      setIsCustom(false);
      form.clearErrors("customAmount");
    },
    [form],
  );

  const enableCustom = useCallback(() => {
    setSelectedTier(null);
    setIsCustom(true);
  }, []);

  const updateCountryCode = useCallback((code) => {
    setCountryCode(code);
  }, []);

  const resolveAmount = useCallback(
    (tiers, customAmountValue) => {
      if (isCustom) return Number(customAmountValue);
      const tier = tiers.find((t) => t.id === selectedTier);
      return tier?.amount || 0;
    },
    [isCustom, selectedTier],
  );

  const onSubmit = useCallback(
    (tiers) =>
      form.handleSubmit(async (data) => {
        const amount = resolveAmount(tiers, data.customAmount);

        if (!Number.isSafeInteger(amount) || amount < MIN_AMOUNT) {
          setErrorMessage(
            `Veuillez choisir un montant entier d'au moins ${MIN_AMOUNT.toLocaleString("fr-FR")} XOF`,
          );
          return;
        }

        setStatus("loading");
        setErrorMessage("");

        const txId = generateTransactionId();
        const idempotencyKey = generateIdempotencyKey();
        setTransactionId(txId);

        let paymentPrepared = false;
        try {
          const result = await initiatePayment({
            amount,
            donorName: data.donorName,
            donorEmail: data.donorEmail,
            transactionId: txId,
            idempotencyKey,
            countryCode,
          });

          if (result.paymentUrl) {
            paymentPrepared = true;
            try {
              await api.post("/api/donations", {
                donorName: data.donorName,
                donorEmail: data.donorEmail,
                phone:
                  data.phone && !/^\+\d{1,3}$/.test(data.phone.trim())
                    ? data.phone
                    : undefined,
                amount,
                currency: "XOF",
                transactionId: txId,
              });
            } catch (error) {
              console.error("[Donation] Checkout created but donation record failed:", {
                transactionId: txId,
                message: error.message,
                status: error.response?.status,
              });
              throw new Error(
                `Le paiement a été préparé, mais son enregistrement a échoué. Ne réessayez pas tout de suite afin d’éviter un doublon. Contactez-nous avec la référence ${txId}.`,
                { cause: error },
              );
            }

            window.location.href = result.paymentUrl;
            return;
          }

          throw new Error("Le lien de paiement sécurisé n'a pas pu être préparé.");
        } catch (err) {
          if (!paymentPrepared) {
            console.error("[Donation] Payment initiation failed:", err.message);
          }
          setStatus("error");
          setErrorMessage(
            err.message || "Une erreur est survenue. Veuillez réessayer.",
          );
        }
      })(),
    [countryCode, form, resolveAmount],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setErrorMessage("");
    setSelectedTier(null);
    setIsCustom(false);
    setCountryCode("GN");
    setTransactionId(null);
    form.reset();
  }, [form]);

  return {
    form,
    selectedTier,
    isCustom,
    status,
    transactionId,
    errorMessage,
    selectTier,
    enableCustom,
    countryCode,
    updateCountryCode,
    onSubmit,
    reset,
  };
}
