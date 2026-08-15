import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import api from "../services/api";

interface Package {
  id: string;
  trackingNumber: string;
  originCity: string;
  destinationCity: string;
  status: string;
  weight: number;
  price: number;
  recipientName: string;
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

export default function HistoryPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (search.trim()) params.append("search", search);
      const res = await api.get(`/packages/all?${params.toString()}`);
      setPackages(res.data.packages);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [page, statusFilter, search]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1">
          <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Historique des envois
          </h1>

          {/* Filtres */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex gap-2">
              {["all", "pending", "in_transit", "delivered", "dispute"].map((s) => (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setPage(1); }}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                    statusFilter === s ? "bg-pink-600 text-white shadow" : "bg-white text-gray-600 hover:bg-pink-50"
                  }`}
                >
                  {s === "all" ? "Tous" : statusConfig[s]?.label || s}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          {/* Tableau */}
          {loading ? (
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-xl"></div>
              ))}
            </div>
          ) : packages.length === 0 ? (
            <p className="text-gray-500">Aucun colis trouvé.</p>
          ) : (
            <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="text-left px-6 py-3">N° suivi</th>
                    <th className="text-left px-6 py-3">Destinataire</th>
                    <th className="text-left px-6 py-3">Trajet</th>
                    <th className="text-left px-6 py-3">Poids</th>
                    <th className="text-left px-6 py-3">Prix</th>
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
                        <td className="px-6 py-4 text-gray-700">{pkg.recipientName}</td>
                        <td className="px-6 py-4 text-gray-700">{pkg.originCity} → {pkg.destinationCity}</td>
                        <td className="px-6 py-4 text-gray-700">{pkg.weight} kg</td>
                        <td className="px-6 py-4 text-gray-700">{pkg.price.toLocaleString()} FCFA</td>
                        <td className="px-6 py-4 text-gray-500">{new Date(pkg.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                          <span className={`badge-status ${s.bg} ${s.text}`}>{s.label}</span>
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
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 rounded-xl text-sm font-medium transition ${
                    page === i + 1 ? "bg-pink-600 text-white shadow" : "bg-white text-gray-600 hover:bg-pink-50"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}