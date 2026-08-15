import { Request, Response } from "express";
import * as authService from "./auth.service";

export async function register(req: Request, res: Response) {
  try {
    const data = req.body;
    const result = await authService.register(data);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { account, password } = req.body;
    const result = await authService.login(account, password);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}