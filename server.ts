import express from "express";
import cors from "cors";
import path from "path";
import { createServer as createViteServer } from "vite";
import { dbInit } from "./src/backend/db.js";
import authRoutes from "./src/backend/routes/auth.js";
import businessRoutes from "./src/backend/routes/businesses.js";
import taskRoutes from "./src/backend/routes/tasks.js";
import dashboardRoutes from "./src/backend/routes/dashboard.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize SQLite Database
  dbInit();

  app.use(cors());
  app.use(express.json());

  // API routes FIRST
  app.use("/api/auth", authRoutes);
  app.use("/api/businesses", businessRoutes);
  app.use("/api/tasks", taskRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production settings
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
