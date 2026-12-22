import { useCallback, useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analyticsService } from "../../../api/services";
import { DashboardLayout } from "../../layouts/DashboardLayout";

function AnalyticsList({
  title,
  items,
  labelKey,
  metricKey = "sessions",
  metricLabel,
}) {
  return (
    <section
      style={{
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <h2
        style={{
          margin: 0,
          padding: "12px 14px",
          color: "#f0fdf4",
          fontSize: 13,
          fontWeight: 700,
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {title}
      </h2>
      {items.length > 0 ? (
        items.map((item, index) => (
          <div
            key={item[labelKey]}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              padding: "10px 14px",
              borderBottom:
                index === items.length - 1
                  ? "none"
                  : "1px solid rgba(255,255,255,0.06)",
              color: "rgba(240,253,244,0.78)",
              fontSize: 12,
            }}
          >
            <span
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {item[labelKey]}
            </span>
            <b style={{ whiteSpace: "nowrap", color: "#f0fdf4" }}>
              {Number(item[metricKey]).toLocaleString("fr-FR")} {metricLabel}
            </b>
          </div>
        ))
      ) : (
        <p
          style={{
            margin: 0,
            padding: "12px 14px",
            color: "rgba(240,253,244,0.5)",
            fontSize: 12,
          }}
        >
          Aucune donnée disponible pour cette période.
        </p>
      )}
    </section>
  );
}

export default function GoogleAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await analyticsService.getDashboard();
      setAnalytics(response.data.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Impossible de charger les rapports Google Analytics. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAnalytics();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAnalytics]);

  return (
    <DashboardLayout>
      <main
        style={{
          minHeight: "100%",
          background:
            "linear-gradient(145deg, #0a2e1a 0%, #0d3d22 55%, #0f4c2a 100%)",
          padding: "24px 20px 36px",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <header
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
            marginBottom: 22,
          }}
        >
          <div>
            <div
              style={{
                color: "#4ade80",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                marginBottom: 5,
              }}
            >
              Audience & acquisition
            </div>
            <h1
              style={{
                margin: 0,
                color: "#f0fdf4",
                fontSize: 22,
                lineHeight: 1.25,
              }}
            >
              Google Analytics 4
            </h1>
            <p
              style={{
                margin: "5px 0 0",
                color: "rgba(240,253,244,0.52)",
                fontSize: 12,
              }}
            >
              Données GA4 des 30 derniers jours
            </p>
          </div>
          <button
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
            style={{
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(255,255,255,0.07)",
              color: "#f0fdf4",
              borderRadius: 9,
              padding: "9px 12px",
              cursor: loading ? "wait" : "pointer",
              opacity: loading ? 0.65 : 1,
              fontSize: 12,
            }}
          >
            <i className="ti ti-refresh" aria-hidden="true" /> Actualiser
          </button>
        </header>

        {loading && (
          <div
            role="status"
            style={{
              padding: "28px 0",
              color: "rgba(240,253,244,0.65)",
              fontSize: 13,
            }}
          >
            Chargement des rapports GA4…
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            style={{
              padding: 16,
              borderRadius: 12,
              border: "1px solid rgba(248,113,113,0.25)",
              background: "rgba(127,29,29,0.18)",
              color: "#fecaca",
              fontSize: 13,
            }}
          >
            <p style={{ margin: "0 0 12px" }}>{error}</p>
            <button
              type="button"
              onClick={loadAnalytics}
              style={{
                border: "1px solid rgba(254,202,202,0.3)",
                background: "transparent",
                color: "inherit",
                borderRadius: 8,
                padding: "7px 10px",
                cursor: "pointer",
              }}
            >
              Réessayer
            </button>
          </div>
        )}

        {!loading && analytics && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: 12,
                marginBottom: 14,
              }}
            >
              {[
                ["Utilisateurs actifs maintenant", analytics.summary.realtimeUsers],
                ["Utilisateurs actifs · 30 jours", analytics.summary.activeUsers],
                ["Sessions", analytics.summary.sessions],
                ["Pages vues", analytics.summary.pageViews],
              ].map(([label, value]) => (
                <article
                  key={label}
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.09)",
                    borderRadius: 12,
                    padding: 15,
                  }}
                >
                  <div
                    style={{
                      color: "rgba(240,253,244,0.52)",
                      fontSize: 11,
                      lineHeight: 1.4,
                    }}
                  >
                    {label}
                  </div>
                  <div
                    style={{
                      color: "#f0fdf4",
                      fontSize: 25,
                      fontWeight: 800,
                      marginTop: 5,
                    }}
                  >
                    {Number(value || 0).toLocaleString("fr-FR")}
                  </div>
                </article>
              ))}
            </div>

            {analytics.daily.length > 0 ? (
              <section
                aria-label="Évolution des visiteurs et pages vues"
                style={{
                  background: "#fff",
                  borderRadius: 14,
                  padding: "14px 12px 5px",
                  height: 270,
                  marginBottom: 14,
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={analytics.daily}
                    margin={{ top: 8, right: 12, left: -18, bottom: 8 }}
                  >
                    <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="pageViews"
                      name="Pages vues"
                      stroke="#16a34a"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="users"
                      name="Utilisateurs actifs"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </section>
            ) : (
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.09)",
                  color: "rgba(240,253,244,0.58)",
                  fontSize: 12,
                  marginBottom: 14,
                }}
              >
                Aucune donnée GA4 pour cette période. Vérifie que le site envoie
                bien les événements de mesure.
              </div>
            )}

            {analytics.topPages?.length > 0 && (
              <AnalyticsList
                title="Pages les plus consultées"
                items={analytics.topPages}
                labelKey="path"
                metricKey="pageViews"
                metricLabel="vues"
              />
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: 12,
                marginTop: 14,
              }}
            >
              <AnalyticsList
                title="Pays des visiteurs"
                items={analytics.countries || []}
                labelKey="country"
                metricLabel="sessions"
              />
              <AnalyticsList
                title="Sources de trafic"
                items={analytics.trafficSources || []}
                labelKey="source"
                metricLabel="sessions"
              />
            </div>
          </>
        )}
      </main>
    </DashboardLayout>
  );
}
