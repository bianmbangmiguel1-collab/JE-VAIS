import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = Router();
const prisma = new PrismaClient();

// ---------- Configuration multer pour les fichiers du véhicule ----------
const vehicleStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "..", "..", "public", "images", "vehicles");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

const uploadVehicleFiles = multer({ storage: vehicleStorage }).fields([
  { name: "exteriorPhoto", maxCount: 1 },
  { name: "interiorPhoto", maxCount: 1 },
  { name: "registrationDoc", maxCount: 1 },
  { name: "insuranceDoc", maxCount: 1 },
  { name: "technicalVisit", maxCount: 1 },
  { name: "driverLicense", maxCount: 1 },
]);

// ---------- Middleware d'authentification ----------
async function authenticateCourier(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Non autorisé" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret-dev") as {
      userId: string;
      role: string;
    };
    if (decoded.role !== "courier" && decoded.role !== "admin") {
      return res.status(403).json({ error: "Réservé aux livreurs" });
    }
    if (decoded.role === "courier") {
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { courierStatus: true },
      });
      if (!user || user.courierStatus !== "approved") {
        return res.status(403).json({
          error: "Votre compte livreur est en attente de validation. Veuillez patienter.",
        });
      }
    }
    (req as any).userId = decoded.userId;
    (req as any).userRole = decoded.role;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide" });
  }
}

// ---------- COLIS DISPONIBLES ----------
router.get("/available", authenticateCourier, async (req, res) => {
  try {
    const packages = await prisma.package.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "desc" },
      include: { packageType: true },
    });
    res.json({ packages });
  } catch (err: any) {
    console.error("Erreur available :", err);
    res.status(400).json({ error: err.message });
  }
});

// ---------- MES LIVRAISONS ----------
router.get("/packages", authenticateCourier, async (req, res) => {
  try {
    const packages = await prisma.package.findMany({
      where: {
        courierId: (req as any).userId,
        status: { in: ["collected", "delivered"] },
      },
      orderBy: { createdAt: "desc" },
      include: { packageType: true },
    });
    res.json({ packages });
  } catch (err: any) {
    console.error("Erreur packages :", err);
    res.status(400).json({ error: err.message });
  }
});

// ---------- PRISE EN CHARGE (COLLECT) ----------
router.put("/package/:id/collect", authenticateCourier, async (req, res) => {
  try {
    const pkg = await prisma.package.findUnique({
      where: { id: req.params.id },
    });
    if (!pkg) return res.status(404).json({ error: "Colis introuvable" });
    if (pkg.status !== "pending") {
      return res.status(400).json({ error: "Ce colis n'est plus disponible" });
    }

    // Mise à jour du colis : on lui assigne le livreur
    const updated = await prisma.package.update({
      where: { id: req.params.id },
      data: { status: "collected", courierId: (req as any).userId },
    });

    try {
      await prisma.trackingEvent.create({
        data: {
          packageId: req.params.id,
          status: "collected",
          description: "Colis pris en charge par le livreur",
          photoUrl: req.body.photoUrl || null,
        },
      });
    } catch (trackingErr) {
      console.error("Erreur création trackingEvent:", trackingErr);
    }

    try {
      await prisma.notification.create({
        data: {
          userId: pkg.senderId,
          title: "Colis en transit",
          message: `Votre colis ${pkg.trackingNumber} a été pris en charge et est en route.`,
          link: `/tracking?number=${pkg.trackingNumber}`,
        },
      });
    } catch (notifErr) {
      console.error("Erreur création notification:", notifErr);
    }

    try {
      const io = req.app.get("io");
      if (io) {
        io.to(pkg.trackingNumber).emit("statusChanged", {
          newStatus: "collected",
          trackingNumber: pkg.trackingNumber,
        });
        io.to(pkg.trackingNumber).emit("newTrackingEvent", {
          status: "collected",
          description: "Colis pris en charge",
          createdAt: new Date().toISOString(),
        });
      }
    } catch (ioErr) {
      console.error("Erreur Socket.io:", ioErr);
    }

    res.json({ package: updated });
  } catch (err: any) {
    console.error("Erreur collecte:", err);
    res.status(400).json({ error: err.message });
  }
});

// ---------- LIVRAISON ----------
router.put("/package/:id/deliver", authenticateCourier, async (req, res) => {
  try {
    const pkg = await prisma.package.findUnique({
      where: { id: req.params.id },
    });
    if (!pkg) return res.status(404).json({ error: "Colis introuvable" });
    if (pkg.status !== "collected") {
      return res.status(400).json({ error: "Ce colis ne peut pas être livré (statut invalide)" });
    }

    const updated = await prisma.package.update({
      where: { id: req.params.id },
      data: { status: "delivered" },
    });

    try {
      await prisma.trackingEvent.create({
        data: {
          packageId: req.params.id,
          status: "delivered",
          description: "Colis livré avec succès",
          photoUrl: req.body.photoUrl || null,
          signature: req.body.signature || null,
        },
      });
    } catch (trackingErr) {
      console.error("Erreur création trackingEvent:", trackingErr);
    }

    try {
      await prisma.notification.create({
        data: {
          userId: pkg.senderId,
          title: "Colis livré",
          message: `Votre colis ${pkg.trackingNumber} a été livré à ${pkg.recipientName}.`,
          link: `/tracking?number=${pkg.trackingNumber}`,
        },
      });
    } catch (notifErr) {
      console.error("Erreur création notification:", notifErr);
    }

    try {
      const io = req.app.get("io");
      if (io) {
        io.to(pkg.trackingNumber).emit("statusChanged", {
          newStatus: "delivered",
          trackingNumber: pkg.trackingNumber,
        });
        io.to(pkg.trackingNumber).emit("newTrackingEvent", {
          status: "delivered",
          description: "Colis livré",
          createdAt: new Date().toISOString(),
        });
      }
    } catch (ioErr) {
      console.error("Erreur Socket.io:", ioErr);
    }

    res.json({ package: updated });
  } catch (err: any) {
    console.error("Erreur livraison:", err);
    res.status(400).json({ error: err.message });
  }
});

// ---------- GAINS ----------
router.get("/earnings", authenticateCourier, async (req, res) => {
  try {
    const packages = await prisma.package.findMany({
      where: {
        courierId: (req as any).userId,
        status: "delivered",
      },
      select: { price: true, createdAt: true, trackingNumber: true },
    });
    const total = packages.reduce((sum, p) => sum + p.price, 0);
    res.json({ total, count: packages.length, packages });
  } catch (err: any) {
    console.error("Erreur earnings :", err);
    res.status(400).json({ error: err.message });
  }
});

// ---------- VÉHICULE ----------
// GET /api/v1/courier/vehicle – récupérer les infos véhicule
router.get("/vehicle", authenticateCourier, async (req, res) => {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: { userId: (req as any).userId },
    });
    if (!vehicle) {
      return res.json({
        vehicleType: "",
        vehiclePlate: "",
        brand: "",
        model: "",
        year: null,
        exteriorPhotoUrl: null,
        interiorPhotoUrl: null,
        registrationDocUrl: null,
        insuranceDocUrl: null,
        technicalVisitUrl: null,
        driverLicenseUrl: null,
        status: "pending",
      });
    }
    res.json(vehicle);
  } catch (err: any) {
    console.error("Erreur GET vehicle:", err);
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/v1/courier/vehicle – créer ou mettre à jour le véhicule
router.put("/vehicle", authenticateCourier, uploadVehicleFiles, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    const { vehicleType, vehiclePlate, brand, model, year } = req.body;

    const data: any = {};
    if (vehicleType !== undefined) data.vehicleType = vehicleType;
    if (vehiclePlate !== undefined) data.vehiclePlate = vehiclePlate;
    if (brand !== undefined) data.brand = brand;
    if (model !== undefined) data.model = model;
    if (year !== undefined) data.year = parseInt(year);

    if (files) {
      if (files.exteriorPhoto?.[0]) data.exteriorPhotoUrl = `/images/vehicles/${files.exteriorPhoto[0].filename}`;
      if (files.interiorPhoto?.[0]) data.interiorPhotoUrl = `/images/vehicles/${files.interiorPhoto[0].filename}`;
      if (files.registrationDoc?.[0]) data.registrationDocUrl = `/images/vehicles/${files.registrationDoc[0].filename}`;
      if (files.insuranceDoc?.[0]) data.insuranceDocUrl = `/images/vehicles/${files.insuranceDoc[0].filename}`;
      if (files.technicalVisit?.[0]) data.technicalVisitUrl = `/images/vehicles/${files.technicalVisit[0].filename}`;
      if (files.driverLicense?.[0]) data.driverLicenseUrl = `/images/vehicles/${files.driverLicense[0].filename}`;
    }

    const vehicle = await prisma.vehicle.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });

    res.json(vehicle);
  } catch (err: any) {
    console.error("Erreur PUT vehicle:", err);
    res.status(400).json({ error: err.message });
  }
});

export default router;