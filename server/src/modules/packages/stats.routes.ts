import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const router = Router();
const prisma = new PrismaClient();

// Middleware pour récupérer l'userId depuis le token
async function getUserFromToken(req: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret-dev") as { userId: string };
    return decoded.userId;
  } catch {
    return null;
  }
}

// Vue d'ensemble
router.get("/overview", async (req, res) => {
  const userId = await getUserFromToken(req);
  if (!userId) return res.status(401).json({ error: "Non autorisé" });

  const [total, inTransit, delivered, disputes, totalSpent] = await Promise.all([
    prisma.package.count({ where: { senderId: userId } }),
    prisma.package.count({ where: { senderId: userId, status: "in_transit" } }),
    prisma.package.count({ where: { senderId: userId, status: "delivered" } }),
    prisma.package.count({ where: { senderId: userId, status: "dispute" } }),
    prisma.package.aggregate({ where: { senderId: userId }, _sum: { price: true } }),
  ]);

  res.json({
    total,
    inTransit,
    delivered,
    disputes,
    totalSpent: totalSpent._sum.price || 0,
  });
});

// Activité journalière (7 jours par défaut)
router.get("/activity", async (req, res) => {
  const userId = await getUserFromToken(req);
  if (!userId) return res.status(401).json({ error: "Non autorisé" });

  const period = parseInt(req.query.period as string) || 7;
  const since = new Date();
  since.setDate(since.getDate() - period);

  const packages = await prisma.package.findMany({
    where: { senderId: userId, createdAt: { gte: since } },
    select: { createdAt: true },
  });

  // Initialiser les 7 derniers jours à 0
  const days: Record<string, number> = {};
  for (let i = 0; i < period; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    days[key] = 0;
  }

  packages.forEach(pkg => {
    const day = new Date(pkg.createdAt).toISOString().split("T")[0];
    if (days[day] !== undefined) days[day]++;
  });

  const activity = Object.entries(days)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date)); // ordre chronologique

  res.json(activity);
});

// Répartition par statut
router.get("/by-status", async (req, res) => {
  const userId = await getUserFromToken(req);
  if (!userId) return res.status(401).json({ error: "Non autorisé" });

  const statuses = await prisma.package.groupBy({
    by: ["status"],
    where: { senderId: userId },
    _count: { status: true },
  });

  const data = statuses.map(s => ({ name: s.status, value: s._count.status }));
  res.json(data);
});

export default router;