import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate, Navigate } from "react-router-dom";
import InputField from "../components/InputField";
import PasswordInputField from "../components/PasswordInputField";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

// Schéma de validation (rôle ajouté)
const registerSchema = z
  .object({
    firstName: z.string().min(2, "Prénom requis"),
    lastName: z.string().min(2, "Nom requis"),
    email: z.string().email("Email invalide"),
    phone: z.string().min(8, "Téléphone invalide"),
    password: z.string().min(6, "Minimum 6 caractères"),
    confirmPassword: z.string(),
    role: z.enum(["customer", "courier"], { required_error: "Choisissez un rôle" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  // Tous les hooks sont appelés ici, AVANT tout retour conditionnel
  const { loginUser, token } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  // Maintenant le retour conditionnel est autorisé
  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    try {
      const response = await api.post("/auth/register", {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role: data.role,
      });

      await loginUser(response.data.token);

      if (response.data.user.role === "courier") {
        navigate("/courier/onboarding");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de l'inscription");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-white p-6">
      <div className="max-w-md w-full bg-white/70 backdrop-blur-md rounded-3xl shadow-2xl p-10">
        <h2 className="text-3xl font-bold text-pink-600 mb-2 text-center">Inscription</h2>
        <p className="text-gray-500 text-center mb-8">Créez votre compte J'vais aussi</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Prénom" name="firstName" register={register} error={errors.firstName} placeholder="Jean" />
            <InputField label="Nom" name="lastName" register={register} error={errors.lastName} placeholder="Dupont" />
          </div>

          <InputField label="Email" name="email" type="email" register={register} error={errors.email} placeholder="vous@exemple.com" />
          <InputField label="Téléphone" name="phone" type="tel" register={register} error={errors.phone} placeholder="+229 97 12 34 56" />

          {/* Choix du rôle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vous êtes ?</label>
            <select
              {...register("role")}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80"
            >
              <option value="">-- Sélectionnez --</option>
              <option value="customer">Client</option>
              <option value="courier">Livreur</option>
            </select>
            {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role.message}</p>}
          </div>

          <PasswordInputField label="Mot de passe" name="password" register={register} error={errors.password} placeholder="••••••" />
          <PasswordInputField label="Confirmer le mot de passe" name="confirmPassword" register={register} error={errors.confirmPassword} placeholder="••••••" />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg hover:shadow-pink-300/50 hover:scale-[1.02] transition-transform duration-200 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Inscription..." : "Créer mon compte"}
          </button>
        </form>

        <p className="text-sm text-gray-500 text-center mt-6">
          Déjà un compte ?{" "}
          <Link to="/login" className="text-pink-600 underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}