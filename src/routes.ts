import { Router } from 'express';
import { createJobRouter } from './modules/job/job.module';
import { createInternalRouter } from "./modules/internal/internal.module";

export function registerRoutes(): Router { 
    const router = Router();

    router.use("/jobs", createJobRouter());
    router.use("/internal", createInternalRouter());
    
    
    return router
}