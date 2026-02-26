import { PrismaClient } from "@prisma/client";
import {
  IService,
  PaginatedResult,
  PaginationParams,
  ServiceMethodOptions,
} from "../interfaces";

export abstract class BaseService<T> implements IService<T> {
  protected readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  abstract findMany(...args: any[]): Promise<PaginatedResult<T>>;
  abstract findById(...args: any[]): Promise<T>;
  abstract create(data: any): Promise<T>;
  abstract update(id: string, data?: any): Promise<T>;
  abstract delete(id: string): Promise<void | T>;

  protected calculateSkip(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  protected buildPaginatedResult<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedResult<T> {
    const totalPages = Math.ceil(total / limit);
    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
