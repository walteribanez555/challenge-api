import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "@prisma/client";
import { Pool } from "pg";

const QUERY_WARN_THRESHOLD_MS = 100;
const QUERY_ERROR_THRESHOLD_MS = 500;

// Create module logger for database operations

/**
 * Global variable to store Prisma client instance
 * This prevents multiple instances in development due to hot reloading
 */
declare global {
  var __prisma: PrismaClient | undefined;
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
/**
 * Prisma client configuration options
 */
const prismaOptions = {
  log: [
    {
      emit: "event" as const,
      level: "query" as const,
    },
    {
      emit: "event" as const,
      level: "error" as const,
    },
    {
      emit: "event" as const,
      level: "info" as const,
    },
    {
      emit: "event" as const,
      level: "warn" as const,
    },
  ],
  errorFormat: "pretty" as const,
};

/**
 * Create and configure Prisma client instance
 */
function createPrismaClient(): PrismaClient {
  // const pool = new Pool({
  //   connectionString: process.env.DATABASE_URL,
  // });

  // const adapter = new PrismaPg(pool);

  const client = new PrismaClient({
    ...prismaOptions,
    adapter,
  });

  // Log queries with performance thresholds (all environments)
  // Per ADR: warn >100ms, error >500ms
  client.$on("query", (e) => {
    const duration = e.duration;
    const queryContext = {
      query: e.query,
      params: e.params,
      duration,
      target: e.target,
    };

    if (duration > QUERY_ERROR_THRESHOLD_MS) {
      console.error(
        { ...queryContext, slowQuery: true, severity: "critical" },
        `Critical slow query detected (${duration}ms > ${QUERY_ERROR_THRESHOLD_MS}ms threshold)`,
      );
    } else if (duration > QUERY_WARN_THRESHOLD_MS) {
      console.warn(
        { ...queryContext, slowQuery: true, severity: "warning" },
        `Slow query detected (${duration}ms > ${QUERY_WARN_THRESHOLD_MS}ms threshold)`,
      );
    } else if (process.env.NODE_ENV === "development") {
      // Only log all queries in development
      console.debug(queryContext, "Query executed");
    }
  });

  // Log errors with structured logging
  client.$on("error", (e) => {
    console.error(
      {
        message: e.message,
        target: e.target,
        timestamp: e.timestamp,
      },
      "Prisma error occurred",
    );
    if (e.target === "database") {
      console.error({ target: e.target }, "Database connection issue detected");
    }
  });

  // Log info and warnings with structured logging
  client.$on("info", (e) => {
    console.info({ message: e.message, timestamp: e.timestamp }, "Prisma info");
  });

  client.$on("warn", (e) => {
    console.warn(
      { message: e.message, timestamp: e.timestamp },
      "Prisma warning",
    );
  });

  return client;
}

/**
 * Singleton Prisma client instance
 * Reuses existing instance in development to prevent connection exhaustion
 */
export const prisma = globalThis.__prisma || createPrismaClient();

// Store in global variable for development hot reloading
if (process.env.NODE_ENV === "development") {
  globalThis.__prisma = prisma;
}

/**
 * Connect to database
 * @returns Promise that resolves when connected
 */
export async function connectDatabase(): Promise<void> {
  try {
    await prisma.$connect();
    console.info("Database connected successfully");
  } catch (error) {
    console.error({ err: error }, "Database connection failed");
    if (error instanceof Error) {
      if (error.message.includes("P1001")) {
        console.error(
          { errorCode: "P1001" },
          "Connection timeout - check database availability",
        );
      } else if (error.message.includes("P1002")) {
        console.error(
          { errorCode: "P1002" },
          "Database connection limit reached",
        );
      }
    }
    throw error;
  }
}

/**
 * Disconnect from database
 * @returns Promise that resolves when disconnected
 */
export async function disconnectDatabase(): Promise<void> {
  try {
    await prisma.$disconnect();
    console.info("Database disconnected successfully");
  } catch (error) {
    console.error({ err: error }, "Database disconnection failed");
    throw error;
  }
}

/**
 * Health check for database connection
 * @returns Promise that resolves with connection status
 */
export async function checkDatabaseHealth(): Promise<{
  status: "healthy" | "unhealthy";
  responseTime?: number;
  error?: string;
}> {
  const startTime = Date.now();

  try {
    await prisma.$queryRaw`SELECT 1 as health_check`;
    const responseTime = Date.now() - startTime;

    return {
      status: "healthy",
      responseTime,
    };
  } catch (error: any) {
    return {
      status: "unhealthy",
      error: error.message,
    };
  }
}

/**
 * Execute database operations in a transaction
 * @param fn Transaction function that receives a transaction client
 * @returns Transaction result
 */
export async function executeTransaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  options?: {
    maxWait?: number;
    timeout?: number;
    isolationLevel?: Prisma.TransactionIsolationLevel;
  },
): Promise<T> {
  if (options) {
    return prisma.$transaction(fn, options);
  }
  return prisma.$transaction(fn);
}

/**
 * Database Service class for managing database operations
 */
export class DatabaseService {
  /**
   * Test database connection
   */
  static async testConnection(): Promise<void> {
    const health = await checkDatabaseHealth();
    if (health.status === "unhealthy") {
      throw new Error(`Database connection failed: ${health.error}`);
    }
  }

  /**
   * Disconnect from database
   */
  static async disconnect(): Promise<void> {
    await disconnectDatabase();
  }

  /**
   * Get database health status
   */
  static async getHealth() {
    return checkDatabaseHealth();
  }

  /**
   * Get database metrics
   * Returns health status and environment info
   */
  static async getMetrics() {
    const health = await checkDatabaseHealth();
    return {
      health,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    };
  }

  /**
   * Validate database schema by checking if migrations are applied
   * Queries the _prisma_migrations table to verify schema is up to date
   */
  static async validateSchema(): Promise<{
    isValid: boolean;
    appliedMigrations: string[];
    error?: string;
  }> {
    try {
      // Check if _prisma_migrations table exists and get applied migrations
      const migrations = await prisma.$queryRaw<
        Array<{ migration_name: string }>
      >`
        SELECT migration_name
        FROM _prisma_migrations
        WHERE finished_at IS NOT NULL
        ORDER BY finished_at ASC
      `;

      const appliedMigrations = migrations.map((m) => m.migration_name);

      return {
        isValid: true,
        appliedMigrations,
      };
    } catch (error: any) {
      // If _prisma_migrations table doesn't exist, schema is not initialized
      if (
        error.message.includes('relation "_prisma_migrations" does not exist')
      ) {
        return {
          isValid: false,
          appliedMigrations: [],
          error: "Database schema not initialized. Run migrations first.",
        };
      }

      return {
        isValid: false,
        appliedMigrations: [],
        error: error.message,
      };
    }
  }
}

/**
 * Cleanup function for graceful shutdown
 */
export async function cleanup(): Promise<void> {
  console.info("Cleaning up database connections...");

  try {
    await disconnectDatabase();
  } catch (error) {
    console.error({ err: error }, "Error during cleanup");
  }
}

// Handle process termination gracefully
process.on("SIGINT", async () => {
  console.info("Received SIGINT, cleaning up...");
  await cleanup();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.info("Received SIGTERM, cleaning up...");
  await cleanup();
  process.exit(0);
});
