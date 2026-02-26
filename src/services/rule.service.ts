// src/services/rule.service.ts
import { PrismaClient, Prisma } from "@prisma/client";
import {
  PlanRuleWithDefinition,
  RuleDefinition,
  RuleDefinitionSchema,
} from "./schema/rule.schema";
import { prisma } from "@/config/database.config";
import { TooManyRequestsException } from "@/common/exceptions/ToManyRequests.exception";

type RuleContext = {
  resource: string;
  action: "create" | "update" | "delete" | string;
  scope: "subscription" | "user" | "global";
  subjectId: string; // ej: subscriptionId
  tx?: Prisma.TransactionClient;
};

export class RuleService {
  protected readonly prisma: PrismaClient;

  constructor() {
    this.prisma = prisma;
  }


  async assertCan(ctx: RuleContext) {
    const db = this.prisma;

    const subscription = await db.subscription.findUnique({
      where: { id: ctx.subjectId },
      include: {
        plan: {
          include: {
            rules: {
              where: { isActive: true },
            },
          },
        },
      },
    });

    if (!subscription) {
      throw new Error("Subscription not found");
    }

    const applicableRules = subscription.plan.rules
      .map((r) => {
        const parsed = RuleDefinitionSchema.safeParse(r.definition);
        if (!parsed.success) return null;

        return {
          ...r,
          definition: parsed.data,
        };
      })
      .filter(
        (r): r is PlanRuleWithDefinition =>
          !!r &&
          r.definition.resource === ctx.resource &&
          r.definition.scope === ctx.scope &&
          r.definition.type === "constraint",
      );
    for (const rule of applicableRules) {
      await this.evaluateRule(rule, ctx, db);
    }
  }

  private async evaluateRule(
    rule: any,
    ctx: RuleContext,
    db: PrismaClient | Prisma.TransactionClient,
  ) {
    const { aggregate, condition, onFail } = rule.definition;

    if (aggregate.operation !== "count") {
      throw new Error(
        `Unsupported aggregate operation: ${aggregate.operation}`,
      );
    }

    if (ctx.resource === "job") {
      const count = await db.job.count({
        where: {
          subscriptionId: ctx.subjectId,
          ...(aggregate.filter ?? {}),
        },
      });

      if (!this.evaluateCondition(count, condition.operator, condition.value)) {
        throw new TooManyRequestsException(
            onFail?.message || "Subscription rule limit reached",
        );
      }
    } else {
      throw new Error(`Unsupported resource: ${ctx.resource}`);
    }
  }

  private evaluateCondition(
    left: number,
    operator: string,
    right: number,
  ): boolean {
    switch (operator) {
      case "<":
        return left < right;
      case "<=":
        return left <= right;
      case ">":
        return left > right;
      case ">=":
        return left >= right;
      case "==":
        return left === right;
      case "!=":
        return left !== right;
      default:
        throw new Error(`Unsupported operator: ${operator}`);
    }
  }
}
