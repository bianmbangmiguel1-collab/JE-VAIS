import { Link, useLocation } from "react-router-dom";

const routeLabels: Record<string, string> = {
  dashboard: "Accueil",
  shipping: "Nouvel envoi",
  tracking: "Suivi",
  history: "Historique",
  stats: "Statistiques",
  profile: "Profil",
  "admin/package-types": "Types colis",
  "admin/pricing": "Tarification",
};

export default function Breadcrumb() {
  const location = useLocation();
  const paths = location.pathname.split("/").filter(Boolean);
  
  if (paths.length === 0) return null;

  return (
    <nav className="flex items-center gap-1 text-sm text-gray-500 mb-4">
      <Link to="/dashboard" className="hover:text-pink-600 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </Link>
      {paths.map((path, index) => (
        <span key={path} className="flex items-center gap-1">
          <span className="text-gray-300">/</span>
          <span className={index === paths.length - 1 ? "text-pink-600 font-medium" : ""}>
            {routeLabels[path] || path}
          </span>
        </span>
      ))}
    </nav>
  );
}