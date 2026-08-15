import { useEffect } from "react";
import { Link } from "react-router-dom";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SuccessModal({ isOpen, onClose }: SuccessModalProps) {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(onClose, 5000); // Ferme automatiquement après 5 secondes
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center border border-pink-100 transform animate-scale-up">
        {/* Logo */}
        <img
          src="/favicon.co.png"
          alt="J'vais aussi"
          className="w-20 h-20 mx-auto mb-4 rounded-2xl shadow-lg"
        />
        
        {/* Titre */}
        <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500 mb-2">
          Bienvenue chez J'vais aussi !
        </h2>
        
        {/* Message */}
        <p className="text-gray-600 text-sm leading-relaxed mb-6">
          Votre compte a été créé avec succès.  
          Vous pouvez maintenant vous connecter.
        </p>

        {/* Bouton de connexion */}
        <Link
          to="/login"
          className="inline-block w-full bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3 px-6 rounded-2xl shadow-lg hover:shadow-pink-300/50 transition-all duration-200"
        >
          🔑 Se connecter
        </Link>
        
        {/* Fermer */}
        <button
          onClick={onClose}
          className="mt-3 text-xs text-gray-400 underline hover:text-pink-600"
        >
          Fermer
        </button>
      </div>
    </div>
  );
}