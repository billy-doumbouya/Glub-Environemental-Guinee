import { useEffect, useState } from "react";
import { toast } from "sonner";
import { newsletterService } from "../../../api/services";
import {
  Button,
  Card,
  ConfirmDialog,
  DashboardLoadingScreen,
  PageHeader,
} from "../ui";
import { DashboardLayout } from "../../layouts/DashboardLayout";

export default function NewsletterPage() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [recipientIds, setRecipientIds] = useState([]);
  const [sending, setSending] = useState(false);
  const [sendConfirmOpen, setSendConfirmOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const response = await newsletterService.getAllAdmin();
        if (active) setSubscribers(response.data.data || []);
      } catch {
        if (active) toast.error("Erreur lors du chargement des inscriptions");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await newsletterService.remove(deleteItem._id);
      setSubscribers((current) =>
        current.filter((subscriber) => subscriber._id !== deleteItem._id),
      );
      toast.success("Inscription supprimée");
      setDeleteItem(null);
    } catch {
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeleting(false);
    }
  };

  const openBroadcastComposer = () => {
    setRecipientIds([]);
    setComposeOpen(true);
  };

  const openIndividualComposer = (subscriber) => {
    setRecipientIds([subscriber._id]);
    setComposeOpen(true);
  };

  const requestSend = () => {
    if (!subject.trim() || !message.trim()) {
      toast.error("Le sujet et le message sont requis");
      return;
    }
    setSendConfirmOpen(true);
  };

  const handleSend = async () => {
    setSending(true);
    try {
      const response = await newsletterService.sendCampaign(
        subject,
        message,
        recipientIds,
      );
      toast.success(response.data.message);
      setSendConfirmOpen(false);
      setComposeOpen(false);
      setSubject("");
      setMessage("");
      setRecipientIds([]);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Erreur lors de l'envoi de la campagne",
      );
    } finally {
      setSending(false);
    }
  };

  const individualRecipient =
    recipientIds.length === 1
      ? subscribers.find((subscriber) => subscriber._id === recipientIds[0])
      : null;

  return (
    <DashboardLayout>
      <div className="p-8">
        <PageHeader
          title={
            <span className="inline-flex items-center gap-2">
              <i className="ti ti-mail-forward" aria-hidden="true" />
              Newsletter
            </span>
          }
          subtitle={`${subscribers.length} inscription(s)`}
          action={
            <Button onClick={openBroadcastComposer} disabled={subscribers.length === 0}>
              <i className="ti ti-send mr-1" aria-hidden="true" />
              Envoyer à tous
            </Button>
          }
        />

        {loading ? (
          <DashboardLoadingScreen />
        ) : (
          <>
            {composeOpen && (
              <Card style={{ marginBottom: "20px" }}>
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {individualRecipient
                        ? `Message à ${individualRecipient.email}`
                        : "Diffusion à tous les inscrits"}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {individualRecipient
                        ? "Ce message sera envoyé uniquement à cette adresse."
                        : "Les adresses seront masquées dans le champ BCC."}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setComposeOpen(false)}
                  >
                    Fermer
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-gray-700">
                      Sujet
                    </label>
                    <input
                      value={subject}
                      onChange={(event) => setSubject(event.target.value)}
                      maxLength={180}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                      placeholder="Sujet du message"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-gray-700">
                      Message
                    </label>
                    <textarea
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      rows={8}
                      className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                      placeholder="Rédigez votre message..."
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={requestSend} disabled={sending}>
                      <i className="ti ti-send mr-1" aria-hidden="true" />
                      {sending ? "Envoi…" : "Envoyer"}
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            <Card>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    {["Adresse email", "Inscrit(e) le", "Actions"].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="px-4 py-3 text-left text-[13px] font-semibold text-gray-500"
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((subscriber) => (
                    <tr
                      key={subscriber._id}
                      className="border-b border-gray-100"
                    >
                      <td className="px-4 py-3 text-[13px] text-gray-700">
                        <a
                          href={`mailto:${subscriber.email}`}
                          className="text-green-800 hover:underline"
                        >
                          {subscriber.email}
                        </a>
                      </td>
                      <td className="px-4 py-3 text-[13px] text-gray-700">
                        {new Date(subscriber.createdAt).toLocaleDateString(
                          "fr-FR",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openIndividualComposer(subscriber)}
                          >
                            <i className="ti ti-send mr-1" aria-hidden="true" />
                            Écrire
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            aria-label={`Supprimer ${subscriber.email}`}
                            onClick={() => setDeleteItem(subscriber)}
                          >
                            <i className="ti ti-trash" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {subscribers.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-6 text-center text-gray-500"
                      >
                        Aucune inscription pour le moment.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            </Card>
          </>
        )}

        <ConfirmDialog
          isOpen={!!deleteItem}
          onClose={() => setDeleteItem(null)}
          onConfirm={handleDelete}
          loading={deleting}
          title="Supprimer l'inscription"
          message={`Supprimer l'adresse ${deleteItem?.email} de la liste de la newsletter ?`}
        />

        <ConfirmDialog
          isOpen={sendConfirmOpen}
          onClose={() => setSendConfirmOpen(false)}
          onConfirm={handleSend}
          loading={sending}
          title={individualRecipient ? "Envoyer le message" : "Envoyer à tous"}
          message={
            individualRecipient
              ? `Envoyer ce message à ${individualRecipient.email} ?`
              : `Envoyer ce message à tous les ${subscribers.length} inscrits ?`
          }
        />
      </div>
    </DashboardLayout>
  );
}
