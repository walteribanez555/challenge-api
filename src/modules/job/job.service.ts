import { BaseService } from "@/common/adapter/base.service";
import { PaginatedResult } from "@/common/interfaces";
import { prisma } from "@/config/database.config";
import { Job } from "@prisma/client";
import { JobQuery } from "./job.validation";
import { ProcessingService } from "@/services/processingService.interface";



export class JobService extends BaseService<any> {
    private processingService: ProcessingService;

    constructor(processingService: ProcessingService) {
        super(prisma);
        this.processingService = processingService;
    }

    async findMany(subscriptionId: string): Promise<PaginatedResult<Job>> {
        const page = 1;
        const jobs = await this.prisma.job.findMany({
            where: {
                subscriptionId,
            }
        });
        const total = jobs.length;
        const limit = total || 10;
        const totalPages = Math.ceil(total / limit) || 1;
        return {
            data: jobs,
            total,
            page,
            limit,
            totalPages,
        };
    }
    async findById(id: string, suscriptionId: string): Promise<Job | null> {
        return this.prisma.job.findUnique({ where: { id: id, subscriptionId : suscriptionId} });
    }
    async create(data: any): Promise<any> {
        // Validate subscription exists
        const subscription = await this.prisma.subscription.findUnique({
            where: { id: data.subscriptionId }
        });

        

        if (!subscription) {
            return null;
        }


        const wallet = await this.prisma.wallet.findFirst({
            where: { subscriptionId: data.subscriptionId }
        });

        
        if(!wallet){
            return null;
        }

        if(wallet.tokenAmount <= 0){
            throw { status: 402 };
        }

        wallet.tokenAmount --;

        await this.prisma.wallet.update({
            where: { id: wallet.id },
            data: { tokenAmount: wallet.tokenAmount }
        })



        // Create the job with required fields
        const jobCreated = await this.prisma.job.create({
            data: {
                webhook: data.webhookUrl,
                status: 'QUEUED',
                subscriptionId: subscription.id,
                options: data.options
            }
        });
        // Log job creation
        await this.prisma.jobLog.create({
            data: {
                jobId: jobCreated.id,
                info: {
                    event: 'CREATED',
                    details: {
                        webhook: data.webhookUrl,
                        options: data.options,
                        subscriptionId: subscription.id
                    },
                    timestamp: new Date().toISOString()
                }
            }
        });

        // Start processing asynchronously, update to COMPLETED or FAILED only
        try {
            await this.processingService.processJob(jobCreated.id, async (err, resultUrl) => {
                if (err) {
                    await this.prisma.job.update({
                        where: { id: jobCreated.id },
                        data: { status: 'FAILED' }
                    });
                    await this.prisma.jobLog.create({
                        data: {
                            jobId: jobCreated.id,
                            info: {
                                event: 'FAILED',
                                details: {
                                    error: typeof err === 'object' && err !== null ? {
                                        message: err.message,
                                        stack: err.stack
                                    } : String(err)
                                },
                                timestamp: new Date().toISOString()
                            }
                        }
                    });
                    // Refund wallet token
                    wallet.tokenAmount++;
                    await this.prisma.wallet.update({
                        where: { id: wallet.id },
                        data: { tokenAmount: wallet.tokenAmount }
                    });
                    console.error(`Job ${jobCreated.id} failed:`, err);
                } else {
                    await this.prisma.job.update({
                        where: { id: jobCreated.id },
                        data: { status: 'COMPLETED', resultUrl }
                    });
                    await this.prisma.jobLog.create({
                        data: {
                            jobId: jobCreated.id,
                            info: {
                                event: 'COMPLETED',
                                details: { resultUrl },
                                timestamp: new Date().toISOString()
                            }
                        }
                    });
                }
            });
        } catch (dispatchErr) {
            // Refund wallet credits
            wallet.tokenAmount++;
            await this.prisma.wallet.update({
                where: { id: wallet.id },
                data: { tokenAmount: wallet.tokenAmount }
            });
            await this.prisma.jobLog.create({
                data: {
                    jobId: jobCreated.id,
                    info: {
                        event: 'DISPATCH_FAILED',
                        details: {
                            error: String(dispatchErr)
                        },
                        timestamp: new Date().toISOString()
                    }
                }
            });
            throw { status: 503 };
        }
        // Return job with status QUEUED after dispatch
        return {
            jobId: jobCreated.id,
            status: 'queued',
            statusUrl: `/v1/jobs/${jobCreated.id}`,
            createdAt: jobCreated.createdAt,
        }
    }
    update(id: string, data?: any): Promise<any> {
        throw new Error("Method not implemented.");
    }
    delete(id: string): Promise<any> {
        throw new Error("Method not implemented.");
    }
}