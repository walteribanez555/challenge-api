import { Request, Response } from "express";
import { CallbackService } from "./callback.service";
import { prisma } from "@/config/database.config";

export class InternalCallbackController {
  static async postCallback(req: Request, res: Response) {
    const { jobId, status, resultUrl } = req.body;
    if (!jobId || !status) {
      return res.status(400).json({ error: "Missing jobId or status" });
    }

    // Use CallbackService to update job status
    const callbackService = new CallbackService();
    let job = await callbackService.updateJobStatus(jobId, status, resultUrl);

    // 2. If webhookUrl is set, deliver result using CallbackService
    if (job && job.webhook) {
      const payload = { jobId, status, resultUrl };
      // Get subscription and user for secret
      const subscription = await prisma.subscription.findUnique({
        where: { id: job.subscriptionId },
        include: { user: true },
      });
      if (!subscription || !subscription.user) {
        return res.status(404).json({ error: { code: "USER_OR_SUBSCRIPTION_NOT_FOUND", message: "User or subscription not found" } });
      }
      const secret = subscription.user.apiSecret || "changeme";
      const webhookResult = await callbackService.sendWebhook(job, payload, secret);
      if (webhookResult.error) {
        return res.status(502).json({ error: webhookResult.error });
      }
    }
  return res.status(200).json({ success: true });
  }
}
