-- CreateTable
CREATE TABLE `validations` (
    `id` VARCHAR(191) NOT NULL,
    `status` ENUM('processing', 'done', 'failed') NOT NULL DEFAULT 'processing',
    `file_name` VARCHAR(191) NOT NULL,
    `file_hash` VARCHAR(191) NOT NULL,
    `file_key` VARCHAR(191) NOT NULL,
    `file_mime` VARCHAR(191) NOT NULL,
    `bank_detected` VARCHAR(191) NULL,
    `bank_confidence` DECIMAL(5, 2) NULL,
    `extracted_fields` JSON NULL,
    `confidence_score` DECIMAL(5, 2) NULL,
    `flags` JSON NULL,
    `is_duplicate` BOOLEAN NOT NULL DEFAULT false,
    `duplicate_of` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `validations_file_hash_idx`(`file_hash`),
    INDEX `validations_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `api_keys` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `key_hash` VARCHAR(191) NOT NULL,
    `credits_remaining` INTEGER NOT NULL DEFAULT 100,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `api_keys_key_hash_key`(`key_hash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
