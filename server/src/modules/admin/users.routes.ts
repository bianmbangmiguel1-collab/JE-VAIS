import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const router = Router();
const prisma = new PrismaClient();

function authenticateAdmin(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Non autorisé" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret-dev") as {
      userId: string;
      role: string;
    };
    if (decoded.role !== "admin") return res.status(403).json({ error: "Réservé aux administrateurs" });
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide" });
  }
}

router.use(authenticateAdmin);

// GET /api/v1/admin/users
router.get("/users", async (req, res) => {
  const { role, status, search } = req.query;
  const where: any = {};
  if (role && role !== "all") where.role = role;
  if (status && status !== "all") {
    if (status === "approved") {
      where.OR = [
        { courierStatus: "approved" },
        { isVerified: true },
      ];
    } else if (status === "pending") {
      where.AND = [
        { courierStatus: { not: "approved" } },
        { courierStatus: { not: "rejected" } },
        { isVerified: false },
      ];
    } else if (status === "rejected") {
      where.courierStatus = "rejected";
    }
  }
  if (search) {
    where.OR = [
      { firstName: { contains: search as string } },
      { lastName: { contains: search as string } },
      { email: { contains: search as string } },
    ];
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      courierStatus: true,
      isVerified: true,
      vehicleDocUrl: true,
      drivingLicenseUrl: true,
      cniUrl: true,
      selfieUrl: true,
      createdAt: true,
    },
  });

  // ✅ Ajout d’un champ status calculé pour que le front fonctionne
  const usersWithStatus = users.map(u => {
    let status = "pending";
    if (u.isVerified) status = "approved";
    else if (u.courierStatus === "rejected") status = "rejected";
    return { ...u, status };
  });

  res.json({ users: usersWithStatus });
});

// PUT /api/v1/admin/users/:id/approve
router.put("/users/:id/approve", async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return res.status(404).json({ error: "Utilisateur introuvable" });

    const updateData: any = { isVerified: true };
    if (user.role === "courier") {
      updateData.courierStatus = "approved";
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: updateData,
      select: { id: true, role: true, courierStatus: true, isVerified: true },
    });

    // ✅ Notification protégée (l’échec ne bloque plus l’approbation)
    try {
      await prisma.notification.create({
        data: {
          userId: req.params.id,
          title: "Compte approuvé",
          message: "Votre compte a été approuvé par l'administrateur.",
          link: user.role === "courier" ? "/courier/dashboard" : "/dashboard",
        },
      });
    } catch (notifErr) {
      console.error("Erreur création notification :", notifErr);
    }

    res.json({ user: updated });
  } catch (err: any) {
    console.error("Erreur approve :", err);
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/v1/admin/users/:id/reject
router.put("/users/:id/reject", async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return res.status(404).json({ error: "Utilisateur introuvable" });

    const data: any = { isVerified: false };
    if (user.role === "courier") {
      data.courierStatus = "rejected";
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data,
      select: { id: true, role: true, courierStatus: true, isVerified: true },
    });

    res.json({ user: updated });
  } catch (err: any) {
    console.error("Erreur reject :", err);
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/v1/admin/users/:id/block
router.put("/users/:id/block", async (req, res) => {
  try {
    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { role: "blocked" },
      select: { id: true, role: true },
    });
    res.json({ user: updated });
  } catch (err: any) {
    console.error("Erreur block :", err);
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/v1/admin/users/:id/activate
router.put("/users/:id/activate", async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return res.status(404).json({ error: "Utilisateur introuvable" });

    let newRole = "customer";
    if (user.courierStatus) {
      newRole = "courier";
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { role: newRole },
      select: { id: true, role: true, courierStatus: true },
    });

    res.json({ user: updated });
  } catch (err: any) {
    console.error("Erreur activate :", err);
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/v1/admin/users/:id
router.delete("/users/:id", async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err: any) {
    console.error("Erreur delete :", err);
    res.status(400).json({ error: err.message });
  }
});

export default router;