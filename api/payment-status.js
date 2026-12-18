const env = globalThis.process?.env || {};

export default async function handler(req, res) {
	if (req.method !== "GET") {
		return res.status(405).json({ error: "Méthode non autorisée" });
	}

	const reference = req.query?.reference || req.query?.ref;
	if (!reference || typeof reference !== "string" || reference.length > 100) {
		return res.status(400).json({ error: "Référence de paiement invalide" });
	}

	if (!env.GENIUSPAY_SECRET_KEY) {
		return res.status(503).json({ error: "La vérification du paiement est temporairement indisponible" });
	}

	const apiBase = (env.GENIUSPAY_API_BASE || "https://api.geniuspay.ci/v2").replace(/\/+$/, "");

	try {
	const response = await fetch(
			`${apiBase}/payments/${encodeURIComponent(reference)}`,
			{
				headers: {
		  Authorization: `Bearer ${env.GENIUSPAY_SECRET_KEY}`,
					Accept: "application/json",
				},
				signal: AbortSignal.timeout(15000),
			},
		);
		const data = await response.json().catch(() => ({}));

		if (!response.ok) {
			return res.status(response.status).json({
				error: response.status === 404 ? "Paiement introuvable" : "Vérification du paiement impossible",
			});
		}

		return res.status(200).json({
			success: true,
			payment: {
				reference: data.reference || reference,
				status: data.status,
				amount: data.amount,
				currency: data.currency,
			},
		});
	} catch (error) {
		console.error("GeniusPay status lookup error:", error.message);
		return res.status(502).json({ error: "Impossible de vérifier le paiement auprès du prestataire" });
	}
}
