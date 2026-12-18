import { useEffect, useState } from "react";
import { checkPaymentStatus } from "../services/geniusPayService";

const FINAL_STATUSES = new Set([
  "completed",
  "failed",
  "cancelled",
  "canceled",
  "expired",
  "refunded",
]);

export function usePaymentVerification(reference) {
  const [result, setResult] = useState({
    reference: null,
    payment: null,
    isLoading: false,
    error: "",
  });

  useEffect(() => {
    if (!reference) return;

    let active = true;
    let timer;
    let attempts = 0;

    const verify = async () => {
      try {
        const result = await checkPaymentStatus(reference);
        if (active) {
          setResult({
            reference,
            payment: result.payment,
            isLoading: false,
            error: "",
          });
        }
        attempts += 1;
        if (
          active &&
          !FINAL_STATUSES.has(result.payment?.status) &&
          attempts < 5
        ) {
          timer = setTimeout(verify, 2000);
        }
      } catch (verificationError) {
        if (active) {
          setResult({
            reference,
            payment: null,
            isLoading: false,
            error: verificationError.message,
          });
        }
      }
    };

    verify();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [reference]);

  return {
    payment: result.reference === reference ? result.payment : null,
    isLoading: Boolean(reference) && result.reference !== reference ||
      (result.reference === reference && result.isLoading),
    error: result.reference === reference ? result.error : "",
  };
}