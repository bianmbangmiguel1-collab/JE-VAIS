import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { adminAuth } from "../../middleware/adminAuth";
import { upload } from "../../config/multer";

const router = Router();
const prisma = new PrismaClient();

router.use(adminAuth);

router.get("/", async (req, res) => {
  const types = await prisma.packageType.findMany({ orderBy: { name: "asc" } });
  res.json(types);
});

router.post("/", upload.single("image"), async (req, res) => {
  try {
    const body = req.body as any;
    let imageUrl: string | null = null;
    if (req.file) {
      imageUrl = `/images/packages/${req.file.filename}`;
    }

    const type = await (prisma.packageType.create as any)({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        priceFactor: parseFloat(body.priceFactor),
        isActive: body.isActive === "true" || body.isActive === true,
        imageUrl,
      },
    });
    res.status(201).json(type);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body as any;
    // On force la conversion en string, avec une sécurité si jamais c'est un tableau
    const existingImageUrl: string | undefined = Array.isArray(body.existingImageUrl)
      ? body.existingImageUrl[0]
      : body.existingImageUrl;

    let imageUrl: string | null = existingImageUrl || null;
    if (req.file) {
      imageUrl = `/images/packages/${req.file.filename}`;
    }

    const updated = await (prisma.packageType.update as any)({
      where: { id },
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        priceFactor: parseFloat(body.priceFactor),
        isActive: body.isActive === "true" || body.isActive === true,
        imageUrl,
      },
    });
    res.json(updated);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await prisma.packageType.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;