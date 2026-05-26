-- CreateEnum
CREATE TYPE "CommissionType" AS ENUM ('percentage', 'fixed');

-- AlterTable
ALTER TABLE "properties" ADD COLUMN     "closed_at" TIMESTAMP(3),
ADD COLUMN     "commission_type" "CommissionType",
ADD COLUMN     "commission_value" DECIMAL(10,2);
