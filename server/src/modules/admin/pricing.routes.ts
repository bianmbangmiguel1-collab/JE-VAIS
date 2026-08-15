import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { adminAuth } from "../../middleware/adminAuth";

const router = Router();
const prisma = new PrismaClient();

router.use(adminAuth);

// Liste des règles
router.get("/", async (req, res) => {
  const rules = await prisma.pricingRule.findMany({
    include: { packageType: true },
    orderBy: [{ originCity: "asc" }, { destinationCity: "asc" }],
  });
  res.json(rules);
});

// Création
router.post("/", async (req, res) => {
  try {
    const { originCity, destinationCity, basePrice, pricePerKg, packageTypeId, isActive } = req.body;
    const rule = await prisma.pricingRule.create({
      data: {
        originCity,
        destinationCity,
        basePrice: parseFloat(basePrice),
        pricePerKg: parseFloat(pricePerKg),
        packageTypeId: packageTypeId || null,
        isActive: isActive === "true" || isActive === true,
      },
    });
    res.status(201).json(rule);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Modification
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { originCity, destinationCity, basePrice, pricePerKg, packageTypeId, isActive } = req.body;
    const updated = await prisma.pricingRule.update({
      where: { id },
      data: {
        originCity,
        destinationCity,
        basePrice: parseFloat(basePrice),
        pricePerKg: parseFloat(pricePerKg),
        packageTypeId: packageTypeId || null,
        isActive: isActive === "true" || isActive === true,
      },
    });
    res.json(updated);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Suppression
router.delete("/:id", async (req, res) => {
  try {
    await prisma.pricingRule.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;