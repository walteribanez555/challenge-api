/*
  Warnings:

  - You are about to drop the column `hash` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[hash]` on the table `Subscription` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `hash` to the `Subscription` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "User_hash_key";

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN     "hash" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "hash";

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_hash_key" ON "Subscription"("hash");
