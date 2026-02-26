import { prisma } from "@/config/database.config";

export class CallbackService {
  async updateJobStatus(jobId: string, status: string, resultUrl?: string) {
    if (status && status.toLowerCase() === "completed") {
      return prisma.job.update({
        where: { id: jobId },
        data: { status: "COMPLETED", resultUrl },
      });
    } else if (status && status.toLowerCase() === "failed") {
      return prisma.job.update({
        where: { id: jobId },
        data: { status: "FAILED" },
      });
    } else {
      return prisma.job.findUnique({ where: { id: jobId } });
    }
  }

  async sendWebhook(job: any, payload: any, secret: string) {
    const crypto = await import("crypto");
    const axios = await import("axios");
    const timestamp = Date.now().toString();
    const signature = crypto.createHmac("sha256", secret)
      .update(JSON.stringify(payload) + timestamp)
      .digest("hex");

    let attempts = 0;
    let delivered = false;
    let lastError = null;
    while (attempts < 3 && !delivered) {
      try {
        await axios.default.post(job.webhook, payload, {
          headers: {
            "X-Signature": signature,
            "X-Timestamp": timestamp,
          },
          timeout: 5000,
        });
        delivered = true;
      } catch (err: any) {
        attempts++;
        lastError = err;
        if (err.response && err.response.status >= 400 && err.response.status < 500) {
          break;
        }
        await new Promise((r) => setTimeout(r, Math.pow(2, attempts - 1) * 1000));
      }
    }
    if (!delivered) {
      return {
        error: {
          code: 'WEBHOOK_DELIVERY_FAILED',
          message: lastError?.message || 'Failed to deliver webhook'
        }
      };
    }
    return { success: true };
  }
}
