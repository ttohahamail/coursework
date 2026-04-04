-- CreateIndex
CREATE FULLTEXT INDEX `apartments_title_description_address_idx` ON `apartments`(`title`, `description`, `address`);
