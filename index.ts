import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { startGameReleaseScheduler } from "./scheduler";
import { setupDownloadServer } from "./download-server";
import path from "path";
import cors from 'cors'; // Import cors

// Assume storage is imported and available, e.g.:
// import * as storage from './storage'; // You would need to implement this

// Mock storage for demonstration purposes if not provided
const storage = {
  getUserByUsername: async (username: string) => {
    // Simulate checking if user exists
    if (username === 'Spy') return { username: 'Spy', role: 'admin' };
    return null;
  },
  createUser: async (username: string, password: string, role: string) => {
    // Simulate creating a user
    console.log(`Simulating user creation: ${username}, ${role}`);
    return { username, role };
  }
};


const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Servir les fichiers statiques du dossier public
app.use('/uploads', express.static(path.join(process.cwd(), 'public/uploads')));

// Configuration CORS
app.use((req, res, next) => {
  // Pour permettre les cookies avec credentials, on ne peut pas utiliser "*"
  const origin = req.headers.origin || 'http://localhost:5000';
  res.header('Access-Control-Allow-Origin', origin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Créer le compte admin Spy au démarrage
  try {
    const existingUser = await storage.getUserByUsername('Spy');
    if (!existingUser) {
      console.log('Création du compte administrateur Spy...');
      const adminUser = await storage.createUser('Spy', 'Spy2012', 'admin');
      console.log('Compte administrateur Spy créé avec succès');
    } else {
      console.log('Le compte Spy existe déjà');
    }
  } catch (error) {
    console.log('Impossible de créer le compte admin (base de données non disponible):', error.message);
  }

  const server = await registerRoutes(app);
  
  // Serveur de téléchargement Spy
  setupDownloadServer(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);

    // Démarrer le planificateur pour vérifier les sorties automatiques de jeux
    startGameReleaseScheduler();
  });
})();