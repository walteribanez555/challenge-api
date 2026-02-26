import cors from "cors";

import express, { Application, Request, Response } from "express";

import cookieParser from "cookie-parser";

import { registerRoutes } from "./routes";
import { errorHandler } from "./common/middleware/error-handler.middleware";

export class AppFactory {
  private app: Application;

  constructor() {
    this.app = express();
    this.configureMiddleware();
    this.configureRoutes();
    this.configureErrorHandling();
  }

  private configureMiddleware() {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(cookieParser());
    this.configureCors();
    this.configureHealthCheck();
  }

  private configureCors() {
     const allowedOrigins = ["http://localhost:3000", "http://localhost:3001", "http://localhost:4000"];

    type CorsCallback = (err: Error | null, allow?: boolean) => void;

    const corsOptions = {
      origin(requestOrigin: string | undefined, callback: CorsCallback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!requestOrigin) return callback(null, true);

        if (allowedOrigins.indexOf(requestOrigin) === -1) {
          console.warn(`Disallowed origin: ${requestOrigin}`);
          const msg = "The CORS policy for this site does not " + "allow access from the specified Origin.";
          return callback(new Error(msg), false);
        }

        return callback(null, true);
      },
      credentials: true,
    };

    this.app.use(cors(corsOptions));
  }

  private configureHealthCheck() {
    this.app.get("/health", (req: Request, res: Response) => {
      res
        .status(200)
        .json({
          status: "ok",
          timestamp: new Date().toISOString(),
          version: "1.0.0",
        });
    });
  }

  private configureRoutes() {
    this.app.use("/v1", registerRoutes());
  }

  private configureErrorHandling() {
    this.app.use("*", (req: Request, res: Response) => {
      res.status(404).json({
        error: "Not Found",
        message: `Route ${req.originalUrl} not found`,
        timestamp: new Date().toISOString(),
      });
    });

    // Global error handler (must be last middleware)
    this.app.use(errorHandler);
  }

  public getApp(): Application {
    return this.app;
  }
}

export const createApp = (): Application => {
  const factory = new AppFactory();
  return factory.getApp();
};
