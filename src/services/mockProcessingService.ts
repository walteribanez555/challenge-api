// mockProcessingService.ts
// Simulates job processing with random failures and delay

import { ProcessingService } from "./processingService.interface";
import axios from "axios";

export class MockProcessingService implements ProcessingService {
  async processJob(jobId: string, onComplete: (err: Error | null, resultUrl?: string) => void): Promise<void> {
    const delay = 3000 + Math.floor(Math.random() * 2000);
    await new Promise(resolve => setTimeout(resolve, delay));
    let status: string;
    let resultUrl: string | undefined;
    let err: Error | null = null;
    if (Math.random() < 0.2) {
      status = "failed";
      err = new Error("Job processing failed (mock)");
    } else {
      status = "completed";
      resultUrl = `https://mock-results.example.com/job/${jobId}`;
    }
    try {
      await axios.post(`${process.env.DOMAIN}/v1/internal/callback`, {
        jobId,
        status,
        resultUrl,
      });
    } catch (callbackErr) {
    }
    onComplete(err, resultUrl);
  }
}
