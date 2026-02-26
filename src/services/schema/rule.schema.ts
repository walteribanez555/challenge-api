// src/modules/rules/rule.schema.ts
import { Prisma } from "@prisma/client";
import { z } from "zod";

export const RuleDefinitionSchema = z.object({
  type: z.literal("constraint"),
  resource: z.string(),          // "job"
  scope: z.enum(["subscription", "user", "global"]),
  aggregate: z.object({
    operation: z.enum(["count"]),
    filter: z.record(z.any()).optional(),
  }),
  condition: z.object({
    operator: z.enum(["<", "<=", ">", ">=", "==", "!="]),
    value: z.number(),
  }),
  onFail: z.object({
    action: z.enum(["reject", "warn"]).optional(),
    message: z.string().optional(),
  }).optional(),
});

export type RuleDefinition = z.infer<typeof RuleDefinitionSchema>;

export type PlanRuleWithDefinition = Prisma.PlanRuleGetPayload<{}> & {
  definition: RuleDefinition;
};