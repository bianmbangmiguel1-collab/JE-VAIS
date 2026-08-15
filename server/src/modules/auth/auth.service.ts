import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export async function register(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role?: string; // ← accepter le rôle
}) {
  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      role: data.role || "customer", // ← enregistrer le rôle
    },
  });

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET || "secret-dev",
    { expiresIn: "7d" }
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role, // ← renvoyer le rôle
    },
    token,
  };
}

export async function login(account: string, password: string) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: account }, { phone: account }],
    },
  });

  if (!user) {
    throw new Error("Identifiants incorrects");
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new Error("Identifiants incorrects");
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET || "secret-dev",
    { expiresIn: "7d" }
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role, // ← renvoyer le rôle
    },
    token,
  };
}