import { BaseController } from "@/common/adapter/base.controller";
import { JobService } from "./job.service";
import { asyncHandler } from "@/common/utils";
import { Request, Response} from "express";
import { JobQuerySchema } from "./job.validation";
import { AuthenticatedRequest } from "@/common/middleware/auth.middleware";
import { RuleService } from "@/services/rule.service";
import { ProcessingService } from "@/services/processingService.interface";
import { MockProcessingService } from "@/services/mockProcessingService";



export class JobController extends BaseController {
    private formatJobResponse(job: any) {
        if (job.status === 'QUEUED') {
            return {
                jobId: job.id,
                status: 'queued',
                createdAt: job.createdAt.toISOString(),
            };
        } else if (job.status === 'COMPLETED') {
            return {
                jobId: job.id,
                status: 'completed',
                resultUrl: job.resultUrl,
                completedAt: job.updatedAt.toISOString(),
            };
        } else if (job.status === 'FAILED') {
            return {
                jobId: job.id,
                status: 'failed',
                error: {
                    code: 'PROCESSING_FAILED',
                    message: 'Job processing failed'
                },
                failedAt: job.updatedAt.toISOString(),
            };
        } else {
            return { jobId: job.id, status: job.status };
        }
    }
    private jobService : JobService;
    private processingService: ProcessingService;
    private ruleService: RuleService;

    constructor() { 
        super();
        this.processingService = new MockProcessingService();
        this.jobService = new JobService(this.processingService);
        this.ruleService = new RuleService();
    }


    public getAllJobs = asyncHandler(async (req: Request, res: Response) => {
    const subscriptionId = (req as AuthenticatedRequest).suscription.id;
    const jobs = await this.jobService.findMany(subscriptionId);
    const formattedJobs = jobs.data.map(this.formatJobResponse);
    return res.json({ data: formattedJobs });
    });

    public getJobById = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const subscriptionId = (req as AuthenticatedRequest).suscription.id;
        const job = await this.jobService.findById(id, subscriptionId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }
        return res.json(this.formatJobResponse(job));
    });

    public createJob = asyncHandler(async (req: Request, res: Response) => {
        const data = JobQuerySchema.parse(req.body);
        const subscriptionId = (req as AuthenticatedRequest).suscription.id;

        // Idempotency logic
        const idempotencyKey = req.header("Idempotency-Key");
        // Simple in-memory cache (for demo, replace with persistent store in production)
        const idempotencyCache = (global as any).idempotencyCache || {};
        (global as any).idempotencyCache = idempotencyCache;

        if (idempotencyKey && idempotencyCache[idempotencyKey]) {
            return res.status(202).json(idempotencyCache[idempotencyKey]);
        }

        await this.ruleService.assertCan({
            resource: "job",
            action: "create",
            scope: "subscription",
            subjectId: subscriptionId,
        });

        try {
            const job = await this.jobService.create({ ...data, subscriptionId });
            if (idempotencyKey) {
                idempotencyCache[idempotencyKey] = job;
            }
            return res.status(202).json(job);
        } catch (err: any) {
            if (err && err.status) {
                return res.status(err.status).json({ error: { code: 'INSUFFICIENT_TOKENS' } });
            }
            throw err;
        }
    });
}