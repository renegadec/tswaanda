import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import RevealManager from "./components/RevealManager.jsx";
import ScrollManager from "./components/ScrollManager.jsx";
import HomePage from "./pages/HomePage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";

// The internal operations tracker is a separate chunk so the public website
// keeps its original page weight and loads without the charts.
const OpsApp = lazy(() => import("./ops/OpsApp.jsx"));

function PublicLayout() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <RevealManager />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          {/* Preserve links from the previous static build. */}
          <Route path="/products.html" element={<Navigate to="/products" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>

        {/* Internal operations tracker. Not linked from the public navigation. */}
        <Route
          path="/ops/*"
          element={
            <Suspense
              fallback={
                <div
                  style={{
                    minHeight: "100vh",
                    display: "grid",
                    placeItems: "center",
                    fontFamily: "Poppins, sans-serif",
                    color: "#627067",
                    fontSize: "0.85rem",
                  }}
                >
                  Opening Naturday operations…
                </div>
              }
            >
              <OpsApp />
            </Suspense>
          }
        />
      </Routes>
    </>
  );
}
