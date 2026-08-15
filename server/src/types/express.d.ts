import { Request } from "express";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      body: any;          // ← autorise req.body à être any partout
      file?: Express.Multer.File;
    }
  }
}