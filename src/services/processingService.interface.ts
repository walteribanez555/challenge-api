// processingService.interface.ts

export interface ProcessingService {
  processJob(
    jobId: string,
    onComplete: (err: Error | null, resultUrl?: string) => void
  ): void;
}
