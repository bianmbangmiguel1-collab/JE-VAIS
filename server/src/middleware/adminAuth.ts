import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function adminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Non autorisé" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret-dev") as { userId: string; role: string };
    if (decoded.role !== "admin") return res.status(403).json({ error: "Accès réservé aux administrateurs" });
    (req as any).userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide" });
  }
}