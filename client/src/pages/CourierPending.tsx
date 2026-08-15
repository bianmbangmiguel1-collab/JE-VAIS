import { useAuth } from "../context/AuthContext";

export default function CourierPending() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-white p-6">
      <div className="glass-card p-8 max-w-md text-center">
        <svg className="w-16 h-16 text-amber-500 mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Compte en attente</h2>
        <p className="text-gray-500">
          Votre compte livreur est en cours de validation. Vous recevrez une notification dès qu'il sera approuvé.
        </p>
      </div>
    </div>
  );
}