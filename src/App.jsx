import { Suspense, useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { router } from "./routes";
import { ErrorBoundary } from "./fallback/ErrorBoundary";
import { LoadingFallback } from "./fallback/LoadingFallback";
import { Toaster } from "sonner";
import "nprogress/nprogress.css";
import { AuthProvider } from "./hooks/useAuth";
import ToastComponent from "./components/ui/Mytoaster";
import { useGlobalChunkErrorHandler } from "./fallback/useGlobalChunkErrorHandler";

export default function App() {
  useGlobalChunkErrorHandler();

  useEffect(() => {
    let previousLocation = window.location.pathname + window.location.search;

    if (typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_path: previousLocation,
        page_location: window.location.href,
        page_title: document.title,
      });
    }

    const unsubscribe = router.subscribe((state) => {
      const location = state.location;
      const pagePath = location.pathname + location.search;

      if (pagePath === previousLocation) return;

      previousLocation = pagePath;
      if (typeof window.gtag === "function") {
        window.gtag("event", "page_view", {
          page_path: pagePath,
          page_location: window.location.origin + pagePath,
          page_title: document.title,
        });
      }
    });

    return unsubscribe;
  }, []);

  return (
    <>
      {/* Gère les erreurs de chargement de chunk */}
      <ErrorBoundary>
        <AuthProvider>
          {" "}
          {/* ← remonté au-dessus de Suspense */}
          <Toaster
            position="top-right"
            richColors
            duration={3000}
            toastOptions={{
              style: { fontFamily: "Inter, sans-serif", fontSize: "14px" },
            }}
          />
          <ToastComponent />
          <HelmetProvider>
            <Suspense fallback={<LoadingFallback />}>
              <RouterProvider router={router} />
            </Suspense>
          </HelmetProvider>
        </AuthProvider>
      </ErrorBoundary>
    </>
  );
}
