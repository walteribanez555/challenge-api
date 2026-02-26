import "dotenv/config";
import {
  PrismaClient,
  JobStatus,
  UserStatus,
  SubscriptionStatus,
  
} from "@prisma/client";
import { Pool } from "pg"
import crypto from "crypto";
import {PrismaPg} from "@prisma/adapter-pg"
import { v4 as uuidv4 } from "uuid";
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

export function generateApiKey(number: number): string {
  // prefijo para distinguirlas (pk_ = public key)
  return `pk_hola${number}`;
}

export function hashApiKey(apiKey: string): string {
  return crypto.createHash("sha256").update(apiKey).digest("hex");
}
async function main() {
  // Cleanup tables to avoid unique constraint errors
  await prisma.jobLog.deleteMany({});
  await prisma.job.deleteMany({});
  await prisma.wallet.deleteMany({});
  await prisma.subscription.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.planRule.deleteMany({});
  await prisma.plan.deleteMany({});
  // Crear dos planes
  const planBasicId = uuidv4();
  const planProId = uuidv4();
  const planBasic = await prisma.plan.create({
    data: {
      id: planBasicId,
      name: "Plan Basic",
    },
  });
  const planPro = await prisma.plan.create({
    data: {
      id: planProId,
      name: "Plan Pro",
    },
  });

  
  // Crear dos usuarios
  const user1Id = uuidv4();
  const user2Id = uuidv4();
  const user1 = await prisma.user.create({
    data: {
      id: user1Id,
      email: "basicuser@example.com",
      name: "Usuario Basic",
      status: UserStatus.ACTIVE,
      apiKey: hashApiKey(generateApiKey(1)),
      apiSecret: hashApiKey("changeme1")
    },
  });
  const user2 = await prisma.user.create({
    data: {
      id: user2Id,
      email: "prouser@example.com",
      name: "Usuario Pro",
      status: UserStatus.ACTIVE,
      apiKey: hashApiKey(generateApiKey(2)),
      apiSecret: hashApiKey("changeme2")
    },
  });

  // Crear suscripciones
  const subscription1 = await prisma.subscription.create({
    data: {
      id: uuidv4(),
      userId: user1.id,
      planId: planBasic.id,
      status: SubscriptionStatus.ACTIVE,
      hash: hashApiKey(generateApiKey(1)),

    },
  });
  const subscription2 = await prisma.subscription.create({
    data: {
      id: uuidv4(),
      userId: user2.id,
      planId: planPro.id,
      status: SubscriptionStatus.ACTIVE,
      hash: hashApiKey(generateApiKey(2)),
    },
  });

  const job2 = await prisma.job.create({
    data: {
      id: uuidv4(),
      status: JobStatus.COMPLETED,
      webhook: "https://webhook.site/pro",
      resultUrl: "https://result.site/pro",
      subscriptionId: subscription2.id,
    },
  });

  await prisma.jobLog.create({
    data: {
      id: uuidv4(),
      info: {
        message: "Job Pro Completed",
        timestamp: new Date().toISOString(),
      },
      jobId: job2.id,
    },
  });

  // Crear reglas para cada plan
  await prisma.planRule.create({
    data: {
      id: uuidv4(),
      name: "Max 1 job in progress per suscription",
      planId: planBasic.id,
      isActive: true,
      definition: {
        type: "constraint",
        resource: "job",
        scope: "subscription",
        aggregate: {
          operation: "count",
          filter: { status: "QUEUED" },
        },
        condition: { operator: "<=", value: 1 },
        onFail: {
          action: "reject",
          message: "Subscription cannot have more than 1 job in progress",
        },
      },
    },
  });
  await prisma.planRule.create({
    data: {
      id: uuidv4(),
      name: "Max 5 jobs in progress per subscription",
      planId: planPro.id,
      isActive: true,
      definition: {
        type: "constraint",
        resource: "job",
        scope: "subscription",
        aggregate: {
          operation: "count",
          filter: { status: "QUEUED" },
        },
        condition: { operator: "<=", value: 5 },
        onFail: {
          action: "reject",
          message: "Subscription cannot have more than 5 jobs in progress",
        },
      },
    },
  });

  const wallet1 = await prisma.wallet.create({
    data: { 
        id: uuidv4(),
        subscriptionId: subscription1.id,
        tokenAmount: 5,
    }
  })

  const wallet2 = await prisma.wallet.create({
    data : { 
        id: uuidv4(),
        subscriptionId: subscription2.id,
        tokenAmount: 10,
    }
  })
}

main()
  .then(() => {
    console.log("Seed completado");
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
