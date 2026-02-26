import { Router } from "express";
import { JobController } from "./job.controller";
import { validateBody } from "@/common/middleware/validation.middleware";
import { JobQuerySchema } from "./job.validation";
import { authenticate } from "@/common/middleware/auth.middleware";

export class JobModule {
  private router: Router;
  private controller: JobController;

  constructor() {
    this.router = Router();
    this.controller = new JobController();
    this.setUpRoutes();
  }

  private setUpRoutes(): void {
    this.router.get("/", authenticate, this.controller.getAllJobs);
    this.router.get("/:id", authenticate, this.controller.getJobById);
    this.router.post(
      "/",
      authenticate,
      validateBody(JobQuerySchema),
      this.controller.createJob,
    );
  }

  public getRouter(): Router {
    return this.router;
  }

  public static create(): JobModule {
    return new JobModule();
  }
}

export function createJobRouter(): Router {
  const module = JobModule.create();
  return module.getRouter();
}
