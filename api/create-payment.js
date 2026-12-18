// api/create-payment.js
const env = globalThis.process?.env || {};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const {
    amount,
    donorName,
    donorEmail,
    transactionId,
    idempotencyKey,
    countryCode,
  } = req.body || {};
  const numericAmount = Number(amount);
  const normalizedCountryCode = String(countryCode || "GN").toUpperCase();

  if (
    !Number.isSafeInteger(numericAmount) ||
    numericAmount <= 0 ||
    !donorName ||
    !donorEmail ||
    !transactionId ||
    !idempotencyKey ||
    !/^[A-Z]{2}$/.test(normalizedCountryCode)
  ) {
    return res.status(400).json({ error: "Informations de don invalides" });
  }

  if (!env.GENIUSPAY_SECRET_KEY) {
    return res.status(503).json({ error: "Le paiement est temporairement indisponible" });
  }

  const apiBase = (env.GENIUSPAY_API_BASE || "https://api.geniuspay.ci/v2").replace(/\/+$/, "");
  const siteUrl = "https://clubenvironnementaldeguinee.org";

  try {
    const response = await fetch(`${apiBase}/payments/initiate`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GENIUSPAY_SECRET_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        reference: transactionId,
        amount: numericAmount,
        currency: "XOF",
        country_code: normalizedCountryCode,
        idempotency_key: idempotencyKey,
        customer_email: donorEmail,
        success_url: `${siteUrl}/don/succes?reference=${encodeURIComponent(transactionId)}`,
        cancel_url: `${siteUrl}/don/echec?reference=${encodeURIComponent(transactionId)}`,
        metadata: { type: "donation" },
      }),
      signal: AbortSignal.timeout(30000),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res
        .status(response.status)
        .json({ error: data?.error || "Erreur GeniusPay" });
    }

    if (!data.checkout_url) {
      return res.status(502).json({ error: "Le prestataire n'a pas retourné de lien de paiement" });
    }

    return res.status(201).json({
      success: true,
      reference: data.reference || transactionId,
      checkoutUrl: data.checkout_url,
    });
  } catch (err) {
    console.error("GeniusPay initiation error:", err.message);
    return res.status(502).json({ error: "Impossible de joindre le prestataire de paiement" });
  }
}
