import { Link } from "react-router-dom";

const recentPackages = [
  { id: "JVA-240601-AB3", from: "Cotonou", to: "Parakou", status: "En transit", date: "06/06/2026" },
  { id: "JVA-240605-M8", from: "Bohicon", to: "Savè", status: "Pris en charge", date: "05/06/2026" },
  { id: "JVA-240520-F2", from: "Cotonou", to: "Abomey", status: "Livré", date: "20/05/2026" },
];

const statusStyles: Record<string, string> = {
  "En transit": "bg-yellow-100 text-yellow-800",
  "Pris en charge": "bg-blue-100 text-blue-800",
  "Livré": "bg-green-100 text-green-800",
};

export default function RecentPackages() {
  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800">📋 Derniers colis</h3>
        <Link to="/history" className="text-sm text-pink-600 hover:underline">Voir tout l'historique</Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-gray-500 border-b">
            <tr>
              <th className="text-left py-2">N° suivi</th>
              <th className="text-left">Trajet</th>
              <th className="text-left">Date</th>
              <th className="text-left">Statut</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {recentPackages.map((pkg) => (
              <tr key={pkg.id} className="border-b last:border-0 hover:bg-pink-50">
                <td className="py-3 font-mono text-pink-600">{pkg.id}</td>
                <td>{pkg.from} → {pkg.to}</td>
                <td>{pkg.date}</td>
                <td>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[pkg.status]}`}>
                    {pkg.status}
                  </span>
                </td>
                <td className="text-right">
                  <Link to={`/tracking?number=${pkg.id}`} className="text-pink-600 hover:underline">Suivre</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}