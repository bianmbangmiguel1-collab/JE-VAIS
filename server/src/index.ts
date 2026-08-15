import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { PrismaClient } from '@prisma/client';

// Routes
import authRoutes from './modules/auth/auth.routes';
import statsRoutes from './modules/packages/stats.routes';
import packageRoutes from './modules/packages/package.routes';
import packageTypesRoutes from './modules/packages/types.routes';
import adminPackageTypesRoutes from './modules/admin/packageTypes.routes';
import adminPricingRoutes from './modules/admin/pricing.routes';
import trackingRoutes from './modules/tracking/tracking.routes';
import activityRoutes from "./modules/activity/activity.routes";
import profileRoutes from "./modules/profile/profile.routes";
import notificationRoutes from "./modules/notifications/notifications.routes";
import courierRoutes from "./modules/courier/courier.routes";          // <-- ajout
import adminUsersRoutes from "./modules/admin/users.routes";        // <-- ajout

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const prisma = new PrismaClient();

// ---------- Middlewares ----------
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Servir les images uploadées
const imagesDir = path.join(__dirname, '..', 'public', 'images', 'packages');
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}
app.use('/images', express.static(path.join(__dirname, '..', 'public', 'images')));

// ---------- Socket.io ----------
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: "http://localhost:5173" },
});
app.set("io", io);

io.on("connection", (socket) => {
  console.log("Client connecté:", socket.id);

  socket.on("subscribe", (trackingNumber: string) => {
    socket.join(trackingNumber);
  });

  socket.on("unsubscribe", (trackingNumber: string) => {
    socket.leave(trackingNumber);
  });

  socket.on("chatMessage", async (data: { trackingNumber: string; message: string; senderId: string }) => {
    try {
      const pkg = await prisma.package.findUnique({ where: { trackingNumber: data.trackingNumber } });
      if (!pkg) return;

      const msg = await prisma.chatMessage.create({
        data: {
          packageId: pkg.id,
          senderId: data.senderId,
          message: data.message,
        },
        include: { sender: { select: { id: true, firstName: true, lastName: true } } },
      });

      io.to(data.trackingNumber).emit("newMessage", msg);
    } catch (err) {
      console.error("Erreur chat:", err);
    }
  });
});

// ---------- Routes ----------
app.get('/api/v1/hello', (req, res) => {
  res.json({ message: "J'vais aussi API - OK" });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/stats', statsRoutes);
app.use('/api/v1/packages/types', packageTypesRoutes);
app.use('/api/v1/packages', packageRoutes);
app.use('/api/v1/tracking', trackingRoutes);
app.use('/api/v1/admin/package-types', adminPackageTypesRoutes);
app.use('/api/v1/admin/pricing', adminPricingRoutes);
app.use("/api/v1/admin", adminUsersRoutes);                         // <-- ajout (monté sur /api/v1/admin, les routes internes commencent par /users)
app.use("/api/v1/courier", courierRoutes);                         // <-- ajout
app.use("/api/v1/activity", activityRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/notifications", notificationRoutes);

// ---------- Lancement ----------
server.listen(PORT, () => {
  console.log(`✅ Backend démarré sur le port ${PORT}`);
});