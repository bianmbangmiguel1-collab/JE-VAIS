import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const router = Router();
const prisma = new PrismaClient();

function authenticate(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Non autorisé" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret-dev") as { userId: string };
    (req as any).userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide" });
  }
}

// GET /api/v1/activity?limit=3
router.get("/", authenticate, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 5;
    const events = await prisma.activityEvent.findMany({
      where: { userId: (req as any).userId }, // Correction ici
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        type: true,
        title: true,
        message: true,
        link: true,
        createdAt: true,
      },
    });
    res.json({ activities: events });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;