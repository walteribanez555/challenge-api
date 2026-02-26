import { Router } from "express";
import { InternalCallbackController } from "./callback.controller";

export class InternalModule {
  private router: Router;

  constructor() {
    this.router = Router();
    this.setUpRoutes();
  }

  private setUpRoutes(): void {
    this.router.post("/callback", InternalCallbackController.postCallback);
  }

  public getRouter(): Router {
    return this.router;
  }

  public static create(): InternalModule {
    return new InternalModule();
  }
}

export function createInternalRouter(): Router {
  const module = InternalModule.create();
  return module.getRouter();
}
