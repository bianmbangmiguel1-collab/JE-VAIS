import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const icons: Record<string, JSX.Element> = {
  dashboard: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  shipping: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
    </svg>
  ),
  tracking: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  ),
  history: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  stats: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18M7 16l4-8 4 4 4-6" />
    </svg>
  ),
  profile: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  admin: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  users: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  logout: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
    </svg>
  ),
  earnings: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  vehicle: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
    </svg>
  ),
  pending: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  ),
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // ---- Construction des menus selon le rôle ----
  let menuItems: { path: string; label: string; icon: string }[] = [];

  if (user?.role === "courier") {
    // Le livreur n'est pas encore approuvé : tout redirige vers /courier/pending sauf déconnexion
    if (user?.courierStatus !== "approved") {
      menuItems = [
        { path: "/courier/pending", label: "Compte en attente", icon: "pending" },
      ];
    } else {
      menuItems = [
        { path: "/courier/dashboard", label: "Tableau de bord", icon: "dashboard" },
        { path: "/courier/available", label: "Colis disponibles", icon: "shipping" },
        { path: "/courier/deliveries", label: "Mes livraisons", icon: "history" },
        { path: "/courier/earnings", label: "Gains", icon: "earnings" },
        { path: "/courier/vehicle", label: "Véhicule", icon: "vehicle" },
        { path: "/profile", label: "Profil", icon: "profile" },
      ];
    }
  } else if (user?.role === "admin") {
    // L'admin voit tout : menu client + administration
    menuItems = [
      { path: "/dashboard", label: "Accueil", icon: "dashboard" },
      { path: "/shipping", label: "Nouvel envoi", icon: "shipping" },
      { path: "/tracking", label: "Suivi colis", icon: "tracking" },
      { path: "/history", label: "Historique", icon: "history" },
      { path: "/stats", label: "Statistiques", icon: "stats" },
      { path: "/admin/package-types", label: "Types colis", icon: "admin" },
      { path: "/admin/pricing", label: "Tarification", icon: "stats" },
      { path: "/admin/users", label: "Utilisateurs", icon: "users" },
      { path: "/profile", label: "Profil", icon: "profile" },
    ];
  } else {
    // Client (ou rôle inconnu) : menu client standard
    menuItems = [
      { path: "/dashboard", label: "Accueil", icon: "dashboard" },
      { path: "/shipping", label: "Nouvel envoi", icon: "shipping" },
      { path: "/tracking", label: "Suivi colis", icon: "tracking" },
      { path: "/history", label: "Historique", icon: "history" },
      { path: "/stats", label: "Statistiques", icon: "stats" },
      { path: "/profile", label: "Profil", icon: "profile" },
    ];
  }

  // Rôle affiché en bas
  const roleLabel =
    user?.role === "courier"
      ? "Livreur"
      : user?.role === "admin"
      ? "Administrateur"
      : "Client";

  return (
    <aside className="w-64 min-h-screen flex flex-col bg-white/70 backdrop-blur-md border-r border-gray-200/60 shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 pt-6 pb-4">
        <img
          src="/favicon.co.png"
          alt="J'vais aussi"
          className="w-9 h-9 rounded-lg shadow-sm"
        />
        <span className="text-lg font-bold text-gray-900 tracking-tight">
          J'vais aussi
        </span>
      </div>

      {/* Menu principal */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-pink-50 text-pink-700 font-semibold"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <span
                className={`${
                  isActive ? "text-pink-600" : "text-gray-400 group-hover:text-gray-600"
                }`}
              >
                {icons[item.icon]}
              </span>
              {item.label}
              {isActive && (
                <span className="ml-auto w-1 h-5 bg-pink-500 rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Profil utilisateur */}
      <div className="px-3 py-3 border-t border-gray-200/60 mt-2">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gray-50/70">
          <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-sm font-medium text-pink-700">
            {user?.firstName?.charAt(0)}
            {user?.lastName?.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500">{roleLabel}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-2 w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-pink-600 hover:bg-pink-50 rounded-lg transition-colors"
        >
          {icons.logout}
          Déconnexion
        </button>
      </div>
    </aside>
  );
}