import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const router = Router();
const prisma = new PrismaClient();

// Middleware d’authentification
function authenticate(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Non autorisé" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret-dev") as {
      userId: string;
      role: string;
    };
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide" });
  }
}

// POST /api/v1/tracking/location
router.post("/location", authenticate, async (req, res) => {
  try {
    const { packageId, latitude, longitude } = req.body;
    if (!packageId || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: "packageId, latitude et longitude sont requis" });
    }

    const pkg = await prisma.package.findUnique({ where: { id: packageId } });
    if (!pkg) return res.status(404).json({ error: "Colis introuvable" });

    const update = await prisma.locationUpdate.create({
      data: {
        packageId,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      },
    });
    res.status(201).json(update);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/tracking/:trackingNumber
router.get("/:trackingNumber", async (req, res) => {
  try {
    const { trackingNumber } = req.params;
    const pkg = await prisma.package.findUnique({
      where: { trackingNumber },
      include: {
        packageType: true,
        sender: { select: { firstName: true, lastName: true, phone: true } },
      },
    });
    if (!pkg) return res.status(404).json({ error: "Colis introuvable" });

    const lastLocation = await prisma.locationUpdate.findFirst({
      where: { packageId: pkg.id },
      orderBy: { createdAt: "desc" },
    });

    res.json({ package: pkg, lastLocation });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;