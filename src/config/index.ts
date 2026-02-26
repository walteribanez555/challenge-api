// src/config/index.ts
// Configuración centralizada para la app

export const config = {
  app: {
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    corsOrigins: (process.env.CORS_ORIGINS || '').split(',').filter(Boolean),
  },
  db: {
    url: process.env.DATABASE_URL || '',
  },
  auth: {
    apiKey: process.env.API_KEY || '',
    jwtSecret: process.env.JWT_SECRET || '',
  },
};
