import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import WelcomeHeader from "../components/dashboard/WelcomeHeader";
import BannerCarousel from "../components/dashboard/BannerCarousel";
import StatCards from "../components/dashboard/StatCards";
import ActivityChart from "../components/dashboard/ActivityChart";
import StatusPieChart from "../components/dashboard/StatusPieChart";
import RecentPackagesTable from "../components/dashboard/RecentPackagesTable";
import ActivityFeed from "../components/dashboard/ActivityFeed"; // ← widget d’activité réelle
import api from "../services/api";

interface Overview {
  total: number;
  inTransit: number;
  delivered: number;
  disputes: number;
  totalSpent: number;
}

interface PackageItem {
  id: string;
  trackingNumber: string;
  originCity: string;
  destinationCity: string;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [activity, setActivity] = useState<{ date: string; count: number }[]>([]);
  const [byStatus, setByStatus] = useState<{ name: string; value: number }[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [overviewRes, activityRes, statusRes, packagesRes] = await Promise.all([
          api.get("/stats/overview"),
          api.get("/stats/activity?period=7"),
          api.get("/stats/by-status"),
          api.get("/packages?limit=5"),
        ]);
        setOverview(overviewRes.data);
        setActivity(activityRes.data);
        setByStatus(statusRes.data);
        const pkgData = packagesRes.data.packages || packagesRes.data;
        setPackages(Array.isArray(pkgData) ? pkgData : []);
      } catch (err) {
        console.error("Erreur lors du chargement des données du dashboard", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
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
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gray-100 h-40 rounded-2xl"></div>
                <div className="bg-gray-100 h-40 rounded-2xl"></div>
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
          <StatCards overview={overview} />

          {/* Graphiques */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ActivityChart data={activity} />
            <StatusPieChart data={byStatus} />
          </div>

          {/* Derniers colis + Activité récente */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RecentPackagesTable packages={packages} />
            </div>
            <div>
              <ActivityFeed />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}