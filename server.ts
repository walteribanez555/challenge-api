import { createApp } from "@/app";

class Server {
  private server: any;
  private isShuttingDown: boolean = false;

  public start() {
    try {
      const app = createApp();

      this.server = app.listen(process.env.PORT || 3000, () => {
        console.log(`Server is running on port ${process.env.PORT || 3000}`);
      });

      // Setup graceful shutdown handlers
      this.setupGracefulShutdown();

      // Handle server errors
      this.server.on("error", this.handleServerError.bind(this));
    } catch (error) {
      console.error("❌ Failed to start server:", error);
      process.exit(1);
    }
  }

  /**
   * Setup graceful shutdown handlers for different signals
   */
  private setupGracefulShutdown(): void {
    // Handle SIGTERM (Docker/Kubernetes shutdown)
    process.on("SIGTERM", () => {
      console.log("📴 SIGTERM received, starting graceful shutdown...");
      this.gracefulShutdown("SIGTERM");
    });

    // Handle SIGINT (Ctrl+C)
    process.on("SIGINT", () => {
      console.log("📴 SIGINT received, starting graceful shutdown...");
      this.gracefulShutdown("SIGINT");
    });

    // Handle uncaught exceptions
    process.on("uncaughtException", (error) => {
      console.error("💥 Uncaught Exception:", error);
      this.gracefulShutdown("uncaughtException");
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (reason, promise) => {
      console.error(
        "💥 Unhandled Promise Rejection at:",
        promise,
        "reason:",
        reason,
      );

      // Log the error but don't shut down for request-related errors
      // Only shut down for critical system errors
      if (this.isCriticalError(reason)) {
        console.error("🚨 Critical error detected, shutting down...");
        this.gracefulShutdown("unhandledRejection");
      } else {
        console.error(
          "⚠️ Non-critical unhandled rejection, continuing operation...",
        );
      }
    });
  }

  /**
   * Determine if an error is critical enough to warrant shutdown
   */
  private isCriticalError(reason: any): boolean {
    // Guard clause: if reason is not an object, treat as non-critical
    if (!reason || typeof reason !== "object") {
      return false;
    }

    // Check for authentication errors (these are normal request errors)
    if (
      reason.name === "UnauthorizedException" ||
      reason.code === "UNAUTHORIZED"
    ) {
      return false;
    }

    // Check for validation errors (these are normal request errors)
    if (reason.name === "ValidationException" || reason.name === "ZodError") {
      return false;
    }

    // Check for HTTP exceptions (these are handled by middleware)
    if (reason.statusCode && reason.statusCode < 500) {
      return false;
    }

    // Check for Prisma errors (these are handled by middleware)
    if (reason.name && reason.name.includes("Prisma")) {
      return false;
    }

    // Check for database connection errors - these ARE critical
    if (
      reason.message &&
      (reason.message.includes("ECONNREFUSED") ||
        reason.message.includes("ENOTFOUND") ||
        reason.message.includes("database") ||
        reason.message.includes("connection"))
    ) {
      return true;
    }

    // Check for system-level errors
    if (reason.code) {
      const criticalCodes = ["EADDRINUSE", "EACCES", "EMFILE", "ENOMEM"];
      if (criticalCodes.includes(reason.code)) {
        return true;
      }
    }

    // Default: treat as non-critical to avoid unnecessary shutdowns
    return false;
  }

  /**
   * Perform graceful shutdown
   */
  private async gracefulShutdown(signal: string): Promise<void> {
    if (this.isShuttingDown) {
      console.log("⏳ Shutdown already in progress...");
      return;
    }

    this.isShuttingDown = true;
    console.log(`🛑 Starting graceful shutdown due to ${signal}...`);

    // Set a timeout for forceful shutdown
    const shutdownTimer = setTimeout(() => {
      console.log("⏰ Forceful shutdown after timeout");
      process.exit(1);
    }, 30000); // 30 seconds timeout

    try {
      // Close HTTP server (stop accepting new connections)
      if (this.server) {
        console.log("🔌 Closing HTTP server...");
        await new Promise<void>((resolve) => {
          this.server.close(() => {
            console.log("✅ HTTP server closed");
            resolve();
          });
        });
      }

      //   // Close database connections
      //   console.log("🗄️  Closing database connections...");
      //   await DatabaseService.disconnect();
      //   console.log("✅ Database connections closed");
      //   // Shutdown PostHog (flush remaining events)
      //   console.log("📊 Shutting down PostHog...");
      //   await shutdownPostHog();
      //   console.log("✅ PostHog shutdown completed");

      // Clear the shutdown timer
      clearTimeout(shutdownTimer);

      console.log("✅ Graceful shutdown completed");
      process.exit(0);
    } catch (error) {
      console.error("❌ Error during graceful shutdown:", error);
      clearTimeout(shutdownTimer);
      process.exit(1);
    }
  }

  /**
   * Handle server-specific errors
   */
  private handleServerError(error: any): void {
    if (error.syscall !== "listen") {
      throw error;
    }

    // Handle specific listen errors with friendly messages
    switch (error.code) {
      case "EACCES":
        console.error(`❌ ${error.code} requires elevated privileges`);
        process.exit(1);
        break;
      case "EADDRINUSE":
        console.error(`❌ ${error.code} is already in use`);
        process.exit(1);
        break;
      default:
        throw error;
    }
  }
}

const server = new Server();
server.start();
