import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";

const router = Router();
const prisma = new PrismaClient();

// Middleware auth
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

// Configuration multer pour les uploads (profils)
const profileUploadDir = path.join(__dirname, "..", "..", "..", "public", "images", "profiles");
if (!fs.existsSync(profileUploadDir)) {
  fs.mkdirSync(profileUploadDir, { recursive: true });
}

const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, profileUploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "profile-" + uniqueSuffix + ext);
  },
});
const uploadProfile = multer({ storage: profileStorage });

// Configuration multer pour les documents livreur
const courierUploadDir = path.join(__dirname, "..", "..", "..", "public", "images", "couriers");
if (!fs.existsSync(courierUploadDir)) {
  fs.mkdirSync(courierUploadDir, { recursive: true });
}

const courierUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, courierUploadDir),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, `courier-${uniqueSuffix}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|svg|webp/;
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowed.test(file.mimetype);
    if (extname && mimetype) return cb(null, true);
    cb(new Error("Seules les images sont autorisées"));
  },
});

// GET /api/v1/profile – infos de l'utilisateur
router.get("/", authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: (req as any).userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      profilePhoto: true,
      cniUrl: true,
      selfieUrl: true,
      isVerified: true,
      role: true,
      courierStatus: true,
      vehicleModel: true,
      vehiclePlate: true,
      vehicleDocUrl: true,
      drivingLicenseUrl: true,
    },
  });
  res.json({ user });
});

// PUT /api/v1/profile – mise à jour des infos
router.put("/", authenticate, async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;
    const updated = await prisma.user.update({
      where: { id: (req as any).userId },
      data: { firstName, lastName, phone },
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, profilePhoto: true },
    });
    res.json({ user: updated });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/v1/profile/photo – upload photo de profil
router.post("/photo", authenticate, uploadProfile.single("photo"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Aucune image fournie" });
    const photoUrl = `/images/profiles/${req.file.filename}`;
    await prisma.user.update({
      where: { id: (req as any).userId },
      data: { profilePhoto: photoUrl },
    });
    res.json({ photoUrl });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/v1/profile/verify – upload CNI + selfie
router.post("/verify", authenticate, uploadProfile.fields([
  { name: "cni", maxCount: 1 },
  { name: "selfie", maxCount: 1 },
]), async (req, res) => {
  try {
    const files = req.files as any;
    const cniUrl = files?.cni?.[0] ? `/images/profiles/${files.cni[0].filename}` : undefined;
    const selfieUrl = files?.selfie?.[0] ? `/images/profiles/${files.selfie[0].filename}` : undefined;

    await prisma.user.update({
      where: { id: (req as any).userId },
      data: {
        ...(cniUrl && { cniUrl }),
        ...(selfieUrl && { selfieUrl }),
      },
    });
    res.json({ cniUrl, selfieUrl, message: "Documents envoyés pour vérification" });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/v1/profile/password – changer mot de passe
router.put("/password", authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: (req as any).userId } });
    if (!user) return res.status(404).json({ error: "Utilisateur introuvable" });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(400).json({ error: "Mot de passe actuel incorrect" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: (req as any).userId },
      data: { password: hashedPassword },
    });
    res.json({ message: "Mot de passe mis à jour" });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/v1/profile/courier-info – informations véhicule
router.put(
  "/courier-info",
  authenticate,
  courierUpload.fields([
    { name: "vehicleDoc", maxCount: 1 },
    { name: "drivingLicense", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { vehicleModel, vehiclePlate } = req.body;
      if (!vehicleModel || !vehiclePlate) {
        return res.status(400).json({ error: "Modèle et plaque sont requis" });
      }

      const files = req.files as any;
      const vehicleDocUrl = files?.vehicleDoc?.[0]
        ? `/images/couriers/${files.vehicleDoc[0].filename}`
        : undefined;
      const drivingLicenseUrl = files?.drivingLicense?.[0]
        ? `/images/couriers/${files.drivingLicense[0].filename}`
        : undefined;

      const updated = await prisma.user.update({
        where: { id: (req as any).userId },
        data: {
          vehicleModel,
          vehiclePlate,
          ...(vehicleDocUrl && { vehicleDocUrl }),
          ...(drivingLicenseUrl && { drivingLicenseUrl }),
          courierStatus: "pending",
        },
        select: {
          id: true,
          role: true,
          courierStatus: true,
          vehicleModel: true,
          vehiclePlate: true,
        },
      });

      res.json({ user: updated });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
);

// ===== CARNET D'ADRESSES =====

// GET /api/v1/profile/addresses
router.get("/addresses", authenticate, async (req, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: (req as any).userId },
    orderBy: { createdAt: "desc" },
  });
  res.json({ addresses });
});

// POST /api/v1/profile/addresses
router.post("/addresses", authenticate, async (req, res) => {
  try {
    const { name, phone, city, address, isDefault } = req.body;
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: (req as any).userId },
        data: { isDefault: false },
      });
    }
    const newAddress = await prisma.address.create({
      data: {
        user: { connect: { id: (req as any).userId } },
        name,
        phone,
        city,
        address,
        isDefault: isDefault || false,
      },
    });
    res.status(201).json({ address: newAddress });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/v1/profile/addresses/:id
router.put("/addresses/:id", authenticate, async (req, res) => {
  try {
    const { name, phone, city, address, isDefault } = req.body;
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: (req as any).userId },
        data: { isDefault: false },
      });
    }
    const updated = await prisma.address.update({
      where: { id: req.params.id },
      data: { name, phone, city, address, isDefault },
    });
    res.json({ address: updated });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/v1/profile/addresses/:id
router.delete("/addresses/:id", authenticate, async (req, res) => {
  try {
    await prisma.address.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;