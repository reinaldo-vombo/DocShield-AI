-- AlterTable
ALTER TABLE `validations` ADD COLUMN `api_key_id` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `validations` ADD CONSTRAINT `validations_api_key_id_fkey` FOREIGN KEY (`api_key_id`) REFERENCES `api_keys`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
