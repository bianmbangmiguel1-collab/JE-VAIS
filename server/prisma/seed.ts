import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // --- Création de l'admin ---
  const email = "ezekielmiguel12@gmail.com";
  const password = "darlinne12";
  const existingAdmin = await prisma.user.findUnique({ where: { email } });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName: "Ezechiel",
        lastName: "Miguel",
        phone: "+22900000000",
        role: "admin",
      },
    });
    console.log("✅ Compte admin créé :", email);
  } else {
    console.log("ℹ️ Le compte admin existe déjà.");
  }

  // --- Insertion des types de colis par défaut ---
  const packageTypes = [
    { name: "Petit", slug: "small", description: "Enveloppes, documents, petits objets", icon: "📄", priceFactor: 0.8 },
    { name: "Moyen", slug: "medium", description: "Vêtements, chaussures, accessoires", icon: "👟", priceFactor: 1.0 },
    { name: "Grand", slug: "large", description: "Électroménager, meubles, cartons lourds", icon: "📦", priceFactor: 1.5 },
    { name: "Fragile", slug: "fragile", description: "Objets cassables, verre, électronique sensible", icon: "🍷", priceFactor: 1.8 },
    { name: "Denrées", slug: "food", description: "Produits alimentaires, plats préparés", icon: "🍲", priceFactor: 1.2 },
    { name: "Valeur", slug: "valuable", description: "Bijoux, argent, documents confidentiels", icon: "💎", priceFactor: 2.0 },
  ];

  for (const pt of packageTypes) {
    await prisma.packageType.upsert({
      where: { slug: pt.slug },
      update: {},
      create: pt,
    });
  }
  console.log("✅ Types de colis insérés");
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());