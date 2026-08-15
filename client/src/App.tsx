import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import StatsPage from "./pages/StatsPage";
import ShippingPage from "./pages/ShippingPage";
import TrackingPage from "./pages/TrackingPage";
import HistoryPage from "./pages/HistoryPage";
import ProfilePage from "./pages/ProfilePage";
import AdminPackageTypes from "./pages/AdminPackageTypes";
import AdminPricingRules from "./pages/AdminPricingRules";
import CourierOnboarding from "./pages/CourierOnboarding";
import CourierDashboard from "./pages/CourierDashboard";
import CourierPending from "./pages/CourierPending";
import AdminUsers from "./pages/AdminUsers";

// Nouvelles pages livreur
import CourierAvailable from "./pages/CourierAvailable";
import CourierDeliveries from "./pages/CourierDeliveries";
import CourierEarnings from "./pages/CourierEarnings";
import CourierVehicle from "./pages/CourierVehicle";

// Composant de protection amélioré (accepte adminOnly et courierOnly)
function ProtectedRoute({
  children,
  adminOnly = false,
  courierOnly = false,
}: {
  children: JSX.Element;
  adminOnly?: boolean;
  courierOnly?: boolean;
}) {
  const { token, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Chargement...</p>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  if (courierOnly && user?.role !== "courier" && user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// Page d'accueil (magnifique, avec logo, drapeau, verre dépoli)
function Home() {
  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center p-6 bg-cover bg-center"
      style={{ backgroundImage: "url('/langing.png')" }}
    >
      <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-xl mx-auto text-center">
        <div className="bg-white/60 backdrop-blur-md rounded-3xl shadow-2xl p-10 border border-white/50">
          {/* Logo + drapeau */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <img
              src="/favicon.co.png"
              alt="J'vais aussi"
              className="w-20 h-20 rounded-2xl shadow-lg"
            />
          </div>

          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500 mb-4">
            J'vais aussi
          </h1>

          <p className="text-gray-700 text-lg leading-relaxed mb-2">
            La livraison de colis{" "}
            <span className="font-semibold text-pink-600">simple, rapide et sécurisée</span>
          </p>
          <p className="text-gray-500 text-sm mb-8">au Bénin et en Afrique de l’Ouest</p>

          <div className="space-y-4">
            <Link to="/register">
              <button className="w-full bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg hover:shadow-pink-300/50 hover:scale-[1.02] transition-transform duration-200">
                S'inscrire gratuitement
              </button>
            </Link>
            <Link to="/login">
              <button className="w-full bg-white/80 text-pink-600 font-bold py-3.5 px-6 rounded-2xl border-2 border-pink-200 backdrop-blur-sm hover:bg-white hover:border-pink-400 transition-all duration-200">
                Se connecter
              </button>
            </Link>
          </div>

          <p className="text-xs text-gray-400 mt-8">
            Déjà plus de 500 colis livrés en toute confiance.
          </p>
        </div>

        <div className="mt-6 text-sm text-gray-600 bg-white/50 backdrop-blur-sm rounded-full py-2 px-6 inline-block">
          Cotonou · Parakou · Bohicon · Abomey · Savè · Ouèssè
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Routes publiques */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Route d'onboarding livreur */}
          <Route
            path="/courier/onboarding"
            element={
              <ProtectedRoute courierOnly>
                <CourierOnboarding />
              </ProtectedRoute>
            }
          />

          {/* Route page d'attente livreur */}
          <Route
            path="/courier/pending"
            element={
              <ProtectedRoute courierOnly>
                <CourierPending />
              </ProtectedRoute>
            }
          />

          {/* Routes protégées (tout utilisateur connecté) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/stats"
            element={
              <ProtectedRoute>
                <StatsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shipping"
            element={
              <ProtectedRoute>
                <ShippingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tracking"
            element={
              <ProtectedRoute>
                <TrackingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <HistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Route tableau de bord livreur */}
          <Route
            path="/courier/dashboard"
            element={
              <ProtectedRoute courierOnly>
                <CourierDashboard />
              </ProtectedRoute>
            }
          />

          {/* NOUVELLES ROUTES LIVREUR */}
          <Route
            path="/courier/available"
            element={
              <ProtectedRoute courierOnly>
                <CourierAvailable />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courier/deliveries"
            element={
              <ProtectedRoute courierOnly>
                <CourierDeliveries />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courier/earnings"
            element={
              <ProtectedRoute courierOnly>
                <CourierEarnings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courier/vehicle"
            element={
              <ProtectedRoute courierOnly>
                <CourierVehicle />
              </ProtectedRoute>
            }
          />

          {/* Routes protégées admin uniquement */}
          <Route
            path="/admin/package-types"
            element={
              <ProtectedRoute adminOnly>
                <AdminPackageTypes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/pricing"
            element={
              <ProtectedRoute adminOnly>
                <AdminPricingRules />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute adminOnly>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}