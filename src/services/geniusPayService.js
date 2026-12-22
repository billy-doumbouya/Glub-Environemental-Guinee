// src/services/geniusPayService.js

/**
 * Génère un ID de transaction unique pour C.E.G
 * Format : CEG-{timestamp}-{random4}
 */
export function generateTransactionId() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CEG-${ts}-${rand}`;
}

export function generateIdempotencyKey() {
  return crypto.randomUUID();
}

/**
 * Initie un paiement via la Vercel Function /api/create-payment
 * La fonction serveur appelle GeniusPay avec les clés secrètes.
 *
 * @param {Object} params
 * @param {number} params.amount        - Montant en XOF
 * @param {string} params.donorName     - Nom complet du donateur
 * @param {string} params.donorEmail    - Email du donateur
 * @param {string} params.transactionId - ID unique généré par generateTransactionId()
 * @returns {Promise<{success: boolean, reference: string, checkoutUrl: string}>}
 */
export async function initiatePayment({
  amount,
  donorName,
  donorEmail,
  transactionId,
  idempotencyKey,
  countryCode,
}) {
  let response;
  try {
    response = await fetch("/api/create-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount,
        donorName,
        donorEmail,
        transactionId,
        idempotencyKey,
        countryCode,
      }),
    });
  } catch (error) {
    console.error("[Donation] Payment endpoint request failed:", error);
    throw new Error(
      "Impossible de joindre le service de paiement. Vérifiez votre connexion puis réessayez.",
      { cause: error },
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error || `Le service de paiement a répondu avec l'erreur ${response.status}.`,
    );
  }

  if (!data?.checkoutUrl || typeof data.checkoutUrl !== "string") {
    throw new Error("Le prestataire n'a pas fourni de lien de paiement valide.");
  }

  return {
    success: true,
    reference: data.reference,
    paymentUrl: data.checkoutUrl,
  };
}

/**
 * Vérifie le statut d'un paiement via la Vercel Function /api/payment-status
 * @param {string} reference - La référence GeniusPay (ex: MTX-A1B2C3D4E5)
 */
export async function checkPaymentStatus(reference) {
  const response = await fetch(
    `/api/payment-status?reference=${encodeURIComponent(reference)}`,
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || "Vérification du paiement impossible");
  }
  return data;
}
