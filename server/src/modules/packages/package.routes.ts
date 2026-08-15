import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";

const router = Router();
const prisma = new PrismaClient();

// Fonction utilitaire pour enregistrer une activité
async function logActivity(userId: string, type: string, title: string, message: string, link?: string) {
  try {
    await prisma.activityEvent.create({
      data: { userId, type, title, message, link },
    });
  } catch (err) {
    console.error("Erreur log activité:", err);
  }
}

// Configuration de multer pour les photos de colis
const packagePhotoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "..", "..", "public", "images", "packages");
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "package-" + uniqueSuffix + ext);
  },
});
const uploadPackagePhoto = multer({ storage: packagePhotoStorage });

// Middleware d'authentification
function authenticate(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Non autorisé" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret-dev") as {
      userId: string;
    };
    (req as any).userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide" });
  }
}

// GET /packages?limit=5 (utilisé par le dashboard)
router.get("/", authenticate, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const packages = await prisma.package.findMany({
      where: { senderId: (req as any).userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        trackingNumber: true,
        originCity: true,
        destinationCity: true,
        status: true,
        createdAt: true,
      },
    });
    res.json({ packages });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// GET /packages/all?page=1&status=delivered&search=JVA (utilisé par l'historique)
router.get("/all", authenticate, async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = 10;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const where: any = { senderId: (req as any).userId };
    if (status && status !== "all") {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { trackingNumber: { contains: search } },
        { recipientName: { contains: search } },
        { destinationCity: { contains: search } },
      ];
    }

    const [packages, total] = await Promise.all([
      prisma.package.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          trackingNumber: true,
          originCity: true,
          destinationCity: true,
          status: true,
          weight: true,
          price: true,
          recipientName: true,
          createdAt: true,
        },
      }),
      prisma.package.count({ where }),
    ]);

    res.json({
      packages,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Calcul du prix (utilise PricingRule en priorité, puis fallback simple)
router.post("/price", authenticate, async (req, res) => {
  const { originCity, destinationCity, packageTypeId, weight } = req.body;

  let rule = await prisma.pricingRule.findFirst({
    where: {
      originCity,
      destinationCity,
      packageTypeId,
      isActive: true,
    },
  });
  if (!rule) {
    rule = await prisma.pricingRule.findFirst({
      where: {
        originCity,
        destinationCity,
        packageTypeId: null,
        isActive: true,
      },
    });
  }
  if (!rule) {
    const packageType = await prisma.packageType.findUnique({
      where: { id: packageTypeId },
    });
    const factor = packageType?.priceFactor ?? 1;
    const basePrice = originCity === destinationCity ? 500 : 1500;
    const price = Math.round((basePrice + weight * 200) * factor);
    return res.json({ price });
  }
  const price = Math.round(rule.basePrice + weight * rule.pricePerKg);
  res.json({ price });
});

// Création d'un colis (avec upload photo)
router.post("/", authenticate, uploadPackagePhoto.single("photo"), async (req, res) => {
  try {
    const {
      originCity,
      destinationCity,
      packageTypeId,
      weight,
      contentDesc,
      recipientName,
      recipientPhone,
      recipientCity,
    } = req.body;

    if (!originCity || !destinationCity || !packageTypeId || !weight) {
      return res.status(400).json({ error: "Champs obligatoires manquants (origine, destination, type, poids)" });
    }

    const packageType = await prisma.packageType.findUnique({
      where: { id: packageTypeId },
    });
    if (!packageType) return res.status(400).json({ error: "Type de colis invalide" });

    let rule = await prisma.pricingRule.findFirst({
      where: {
        originCity,
        destinationCity,
        packageTypeId,
        isActive: true,
      },
    });
    if (!rule) {
      rule = await prisma.pricingRule.findFirst({
        where: {
          originCity,
          destinationCity,
          packageTypeId: null,
          isActive: true,
        },
      });
    }
    let price: number;
    if (rule) {
      price = Math.round(rule.basePrice + Number(weight) * rule.pricePerKg);
    } else {
      const factor = packageType.priceFactor;
      const basePrice = originCity === destinationCity ? 500 : 1500;
      price = Math.round((basePrice + Number(weight) * 200) * factor);
    }

    let photoUrl: string | null = null;
    if (req.file) {
      photoUrl = `/images/packages/${req.file.filename}`;
    }

    const trackingNumber = "JVA-" + Date.now().toString(36).toUpperCase();
    const pkg = await prisma.package.create({
      data: {
        trackingNumber,
        senderId: (req as any).userId,
        originCity,
        destinationCity,
        packageTypeId,
        weight: Number(weight),
        price,
        contentDesc,
        recipientName,
        recipientPhone,
        recipientCity,
        photoUrl,
      },
    });

    // Enregistrer l'activité
    await logActivity(
      (req as any).userId,
      "package_created",
      "Nouveau colis",
      `Colis ${trackingNumber} créé (${originCity} → ${destinationCity})`,
      `/tracking?number=${trackingNumber}`
    );

    // Créer la notification
    await prisma.notification.create({
      data: {
        userId: (req as any).userId,
        title: "Nouveau colis",
        message: `Votre colis ${trackingNumber} a été enregistré (${originCity} → ${destinationCity}).`,
        link: `/tracking?number=${trackingNumber}`,
      },
    });

    // Émettre un événement Socket.io pour informer le client abonné
    try {
      const io = req.app.get("io");
      if (io) {
        io.to(trackingNumber).emit("statusChanged", {
          newStatus: "pending",
          trackingNumber,
        });
        io.to(trackingNumber).emit("newTrackingEvent", {
          status: "pending",
          description: "Colis enregistré",
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error("Erreur Socket.io:", err);
    }

    res.status(201).json({ package: pkg });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// POST /packages/:id/share – partager un colis
router.post("/:id/share", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pkg = await prisma.package.findUnique({ where: { id } });
    if (!pkg || pkg.senderId !== (req as any).userId) {
      return res.status(403).json({ error: "Action interdite" });
    }
    const shareToken = `JVA-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
    await prisma.packageShare.create({
      data: { packageId: id, shareToken },
    });
    res.json({ shareUrl: shareToken });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// POST /packages/:id/messages – envoyer un message (chat)
router.post("/:id/messages", authenticate, async (req, res) => {
  try {
    const { message } = req.body;
    const pkg = await prisma.package.findUnique({ where: { id: req.params.id } });
    if (!pkg) return res.status(404).json({ error: "Colis introuvable" });

    const msg = await prisma.chatMessage.create({
      data: {
        packageId: req.params.id,
        senderId: (req as any).userId,
        message,
      },
      include: { sender: { select: { id: true, firstName: true, lastName: true } } },
    });

    const io = req.app.get("io");
    if (io) {
      io.to(pkg.trackingNumber).emit("newMessage", msg);
    }

    res.status(201).json(msg);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;