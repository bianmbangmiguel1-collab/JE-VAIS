import { Link } from "react-router-dom";

interface Package {
  id: string;
  trackingNumber: string;
  originCity: string;
  destinationCity: string;
  status: string;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; bg: string; text: string; icon: JSX.Element }> = {
  pending: {
    label: "En attente",
    bg: "bg-gray-100",
    text: "text-gray-700",
    icon: <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  },
  in_transit: {
    label: "En transit",
    bg: "bg-amber-100",
    text: "text-amber-700",
    icon: <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" /></svg>,
  },
  delivered: {
    label: "Livré",
    bg: "bg-emerald-100",
    text: "text-emerald-700",
    icon: <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  },
  dispute: {
    label: "Litige",
    bg: "bg-red-100",
    text: "text-red-700",
    icon: <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>,
  },
};

export default function RecentPackagesTable({ packages }: { packages: Package[] }) {
  if (packages.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <p className="text-gray-400">Aucun colis pour le moment.</p>
        <Link to="/shipping" className="text-pink-600 text-sm mt-2 inline-block hover:underline">Créer votre premier envoi →</Link>
      </div>
    );
  }

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">Derniers colis</h3>
        <Link to="/history" className="text-pink-600 text-sm hover:underline">Voir tout</Link>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase">
          <tr>
            <th className="text-left px-6 py-3">N° suivi</th>
            <th className="text-left px-6 py-3">Trajet</th>
            <th className="text-left px-6 py-3">Date</th>
            <th className="text-left px-6 py-3">Statut</th>
            <th className="text-right px-6 py-3">Action</th>
          </tr>
        </thead>
        <tbody>
          {packages.map((pkg) => {
            const s = statusConfig[pkg.status] || statusConfig.pending;
            return (
              <tr key={pkg.id} className="border-b border-gray-50 last:border-0 hover:bg-pink-50/30 transition-colors">
                <td className="px-6 py-4 font-mono text-pink-600 font-medium">{pkg.trackingNumber}</td>
                <td className="px-6 py-4 text-gray-700">{pkg.originCity} → {pkg.destinationCity}</td>
                <td className="px-6 py-4 text-gray-500">{new Date(pkg.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                    {s.icon}
                    {s.label}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Link to={`/tracking?number=${pkg.trackingNumber}`} className="text-pink-600 hover:underline text-xs font-medium">Suivre →</Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}