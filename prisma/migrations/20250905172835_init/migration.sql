/*
  Warnings:

  - You are about to drop the column `zip` on the `locations` table. All the data in the column will be lost.
  - Added the required column `zipCode` to the `locations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."locations" DROP COLUMN "zip",
ADD COLUMN     "zipCode" TEXT NOT NULL;
