/*
  Warnings:

  - A unique constraint covering the columns `[activation_link]` on the table `bookings` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `bookings` ADD COLUMN `activation_link` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `bookings_activation_link_key` ON `bookings`(`activation_link`);
