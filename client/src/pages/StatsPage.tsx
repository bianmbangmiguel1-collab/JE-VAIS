import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import WelcomeHeader from "../components/dashboard/WelcomeHeader";
import BannerCarousel from "../components/dashboard/BannerCarousel";
import StatCards from "../components/dashboard/StatCards";
import ActivityChart from "../components/dashboard/ActivityChart";
import StatusPieChart from "../components/dashboard/StatusPieChart";
import api from "../services/api";

interface Overview {
  total: number;
  inTransit: number;
  delivered: number;
  disputes: number;
  totalSpent: number;
}

export default function StatsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [activity, setActivity] = useState<{ date: string; count: number }[]>([]);
  const [byStatus, setByStatus] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(7);

  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
      try {
        const [overviewRes, activityRes, statusRes] = await Promise.all([
          api.get("/stats/overview"),
          api.get(`/stats/activity?period=${period}`),
          api.get("/stats/by-status"),
        ]);
        setOverview(overviewRes.data);
        setActivity(activityRes.data);
        setByStatus(statusRes.data);
      } catch (err) {
        console.error("Erreur de chargement des statistiques", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [period]);

  if (loading && !overview) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <main className="p-6 flex-1">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-gray-200 rounded w-1/4"></div>
              <div className="h-48 sm:h-64 lg:h-80 bg-gray-100 rounded-2xl"></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-gray-100 h-24 rounded-2xl"></div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-100 h-80 rounded-2xl"></div>
                <div className="bg-gray-100 h-80 rounded-2xl"></div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1 space-y-6">
          <WelcomeHeader />
          <BannerCarousel />

          {/* Sélecteur de période */}
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18M7 16l4-8 4 4 4-6" />
              </svg>
              Statistiques détaillées
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setPeriod(7)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                  period === 7 ? "bg-pink-600 text-white shadow" : "bg-white text-gray-600 hover:bg-pink-50"
                }`}
              >
                7 jours
              </button>
              <button
                onClick={() => setPeriod(30)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                  period === 30 ? "bg-pink-600 text-white shadow" : "bg-white text-gray-600 hover:bg-pink-50"
                }`}
              >
                30 jours
              </button>
            </div>
          </div>

          {/* Cartes statistiques */}
          <StatCards overview={overview} />

          {/* Graphiques */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ActivityChart data={activity} period={period} />
            <StatusPieChart data={byStatus} />
          </div>
        </main>
      </div>
    </div>
  );
}