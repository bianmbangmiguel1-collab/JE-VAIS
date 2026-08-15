import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate, Navigate } from "react-router-dom";
import InputField from "../components/InputField";
import PasswordInputField from "../components/PasswordInputField";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const loginSchema = z.object({
  account: z.string().min(1, "Email ou téléphone requis"),
  password: z.string().min(1, "Mot de passe requis"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const { loginUser, token } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tous les hooks AVANT le retour conditionnel
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  // Redirection si déjà connecté
  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      const response = await api.post("/auth/login", {
        account: data.account,
        password: data.password,
      });

      // loginUser met à jour le contexte (optionnel, car on utilise directement la réponse)
      await loginUser(response.data.token);

      // Redirection immédiate selon le rôle retourné par l'API
      const role = response.data.user.role;
      if (role === "courier") {
        navigate("/courier/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de la connexion");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-white p-6">
      <div className="max-w-md w-full bg-white/70 backdrop-blur-md rounded-3xl shadow-2xl p-10">
        <img
          src="/favicon.co.png"
          alt="J'vais aussi"
          className="w-16 h-16 mx-auto mb-4 rounded-2xl shadow-lg"
        />
        <h2 className="text-3xl font-bold text-pink-600 mb-2 text-center">Connexion</h2>
        <p className="text-gray-500 text-center mb-8">Connectez-vous à votre compte J'vais aussi</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <InputField
            label="Email ou téléphone"
            name="account"
            register={register}
            error={errors.account}
            placeholder="bianmbangmiguel@gmail.com"
          />
          <PasswordInputField
            label="Mot de passe"
            name="password"
            register={register}
            error={errors.password}
            placeholder="••••••"
          />

          <div className="flex justify-end mt-2">
            <a href="#" className="text-sm text-pink-600 underline">Mot de passe oublié ?</a>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg hover:shadow-pink-300/50 hover:scale-[1.02] transition-transform duration-200 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="text-sm text-gray-500 text-center mt-6">
          Pas encore de compte ?{" "}
          <Link to="/register" className="text-pink-600 underline">S'inscrire gratuitement</Link>
        </p>
      </div>
    </div>
  );
}