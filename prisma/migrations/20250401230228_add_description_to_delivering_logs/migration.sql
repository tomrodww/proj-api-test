/*
  Warnings:

  - Added the required column `description` to the `delivering_logs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "delivering_logs" ADD COLUMN     "description" TEXT NOT NULL;
