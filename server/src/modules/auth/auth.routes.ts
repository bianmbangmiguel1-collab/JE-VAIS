import { Router } from "express";
import * as authController from "./auth.controller";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

// Routes d'authentification
router.post("/register", authController.register);
router.post("/login", authController.login);

// Récupérer le profil utilisateur avec le token JWT
router.get("/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "Non autorisé" });
  }

  const token = authHeader.split(" ")[1]; // "Bearer <token>"
  if (!token) {
    return res.status(401).json({ error: "Token manquant" });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret-dev"
    ) as { userId: string; role: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        profilePhoto: true,
        cniUrl: true,
        selfieUrl: true,
        isVerified: true,
        courierStatus: true,
        vehicleModel: true,
        vehiclePlate: true,
        vehicleDocUrl: true,
        drivingLicenseUrl: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: "Utilisateur introuvable" });
    }

    res.json({ user });
  } catch (err) {
    res.status(401).json({ error: "Token invalide" });
  }
});

export default router;