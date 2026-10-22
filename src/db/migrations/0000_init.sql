CREATE TABLE `audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`action` varchar(32) NOT NULL,
	`entity` varchar(64) NOT NULL,
	`entity_id` varchar(64),
	`diff` json,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `case_studies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` text NOT NULL,
	`slug` varchar(200) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'draft',
	`published_at` datetime(3),
	`scheduled_for` datetime(3),
	`deleted_at` datetime(3),
	`client_name` text,
	`client_logo_id` int,
	`industry` text,
	`location` text,
	`summary` text,
	`challenge` text,
	`solution` text,
	`results` text,
	`metrics` json NOT NULL DEFAULT (json_array()),
	`services_provided` json NOT NULL DEFAULT (json_array()),
	`project_date` datetime(3),
	`duration` text,
	`featured_image_id` int,
	`gallery_ids` json NOT NULL DEFAULT (json_array()),
	`testimonial_quote` text,
	`testimonial_author` text,
	`testimonial_role` text,
	`related_case_study_ids` json NOT NULL DEFAULT (json_array()),
	`featured` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 0,
	`author_id` int,
	`seo_title` text,
	`seo_description` text,
	`canonical_url` text,
	`og_title` text,
	`og_description` text,
	`og_image_id` int,
	`robots_index` boolean NOT NULL DEFAULT true,
	`robots_follow` boolean NOT NULL DEFAULT true,
	`focus_keyword` text,
	`schema_override` json,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `case_studies_id` PRIMARY KEY(`id`),
	CONSTRAINT `case_studies_slug_idx` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `product_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` varchar(200) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'draft',
	`published_at` datetime(3),
	`scheduled_for` datetime(3),
	`deleted_at` datetime(3),
	`parent_id` int,
	`description` text,
	`image_id` int,
	`sort_order` int NOT NULL DEFAULT 0,
	`author_id` int,
	`seo_title` text,
	`seo_description` text,
	`canonical_url` text,
	`og_title` text,
	`og_description` text,
	`og_image_id` int,
	`robots_index` boolean NOT NULL DEFAULT true,
	`robots_follow` boolean NOT NULL DEFAULT true,
	`focus_keyword` text,
	`schema_override` json,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `product_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `product_categories_slug_idx` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `product_extra_categories` (
	`product_id` int NOT NULL,
	`category_id` int NOT NULL,
	CONSTRAINT `product_extra_categories_product_id_category_id_pk` PRIMARY KEY(`product_id`,`category_id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` text NOT NULL,
	`slug` varchar(200) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'draft',
	`published_at` datetime(3),
	`scheduled_for` datetime(3),
	`deleted_at` datetime(3),
	`sku` varchar(100),
	`brand` text,
	`model` text,
	`category_id` int NOT NULL,
	`short_description` text,
	`description` text,
	`image_ids` json NOT NULL DEFAULT (json_array()),
	`specifications` json NOT NULL DEFAULT (json_array()),
	`features` json NOT NULL DEFAULT (json_array()),
	`document_ids` json NOT NULL DEFAULT (json_array()),
	`price_min` int,
	`price_max` int,
	`currency` varchar(3) NOT NULL DEFAULT 'PKR',
	`price_display` varchar(32) NOT NULL DEFAULT 'on_request',
	`availability` varchar(32) NOT NULL DEFAULT 'in_stock',
	`related_product_ids` json NOT NULL DEFAULT (json_array()),
	`featured` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 0,
	`cta_mode` varchar(32) NOT NULL DEFAULT 'enquiry_and_whatsapp',
	`external_url` text,
	`author_id` int,
	`seo_title` text,
	`seo_description` text,
	`canonical_url` text,
	`og_title` text,
	`og_description` text,
	`og_image_id` int,
	`robots_index` boolean NOT NULL DEFAULT true,
	`robots_follow` boolean NOT NULL DEFAULT true,
	`focus_keyword` text,
	`schema_override` json,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `products_sku_unique` UNIQUE(`sku`),
	CONSTRAINT `products_slug_idx` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `enquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` varchar(32) NOT NULL DEFAULT 'general',
	`name` text NOT NULL,
	`email` varchar(254) NOT NULL,
	`phone` text,
	`company` text,
	`city` text,
	`message` text NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'new',
	`notes` text,
	`source_page` varchar(500),
	`referrer` text,
	`utm_source` text,
	`utm_medium` text,
	`utm_campaign` text,
	`product_id` int,
	`ip_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `enquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lead_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` varchar(32) NOT NULL,
	`source_page` varchar(500),
	`referrer` text,
	`utm_source` text,
	`utm_medium` text,
	`utm_campaign` text,
	`product_id` int,
	`ip_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `lead_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` int AUTO_INCREMENT NOT NULL,
	`storage_key` varchar(255) NOT NULL,
	`original_filename` text NOT NULL,
	`mime` varchar(100) NOT NULL,
	`size` int NOT NULL,
	`width` int,
	`height` int,
	`alt_text` text,
	`caption` text,
	`variants` json NOT NULL DEFAULT (json_array()),
	`created_by` int,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `media_id` PRIMARY KEY(`id`),
	CONSTRAINT `media_storageKey_unique` UNIQUE(`storage_key`)
);
--> statement-breakpoint
CREATE TABLE `pages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`kind` varchar(32) NOT NULL,
	`key` varchar(32),
	`title` text NOT NULL,
	`slug` varchar(200) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'draft',
	`published_at` datetime(3),
	`scheduled_for` datetime(3),
	`deleted_at` datetime(3),
	`parent_id` int,
	`hero_heading` text,
	`hero_subheading` text,
	`hero_image_id` int,
	`sections` json NOT NULL DEFAULT (json_array()),
	`fields` json NOT NULL DEFAULT (json_object()),
	`author_id` int,
	`seo_title` text,
	`seo_description` text,
	`canonical_url` text,
	`og_title` text,
	`og_description` text,
	`og_image_id` int,
	`robots_index` boolean NOT NULL DEFAULT true,
	`robots_follow` boolean NOT NULL DEFAULT true,
	`focus_keyword` text,
	`schema_override` json,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `pages_key_unique` UNIQUE(`key`),
	CONSTRAINT `pages_slug_idx` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `redirects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`from_path` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
	`to_path` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
	`status_code` int NOT NULL DEFAULT 301,
	`hits` int NOT NULL DEFAULT 0,
	`last_hit_at` datetime(3),
	`automatic` boolean NOT NULL DEFAULT false,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `redirects_id` PRIMARY KEY(`id`),
	CONSTRAINT `redirects_fromPath_unique` UNIQUE(`from_path`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(64) NOT NULL,
	`value` json NOT NULL,
	`updated_by` int,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `settings_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `password_reset_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`token_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`used_at` datetime(3),
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `password_reset_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `password_reset_tokens_tokenHash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`key` varchar(255) NOT NULL,
	`count` int NOT NULL DEFAULT 0,
	`reset_at` datetime(3) NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `rate_limits_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
	`user_id` int NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`ip_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin,
	`user_agent` text,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(254) NOT NULL,
	`name` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` varchar(32) NOT NULL DEFAULT 'editor',
	`active` boolean NOT NULL DEFAULT true,
	`last_login_at` datetime(3),
	`failed_login_count` int NOT NULL DEFAULT 0,
	`locked_until` datetime(3),
	`password_changed_at` datetime(3),
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
ALTER TABLE `audit_log` ADD CONSTRAINT `audit_log_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `case_studies` ADD CONSTRAINT `case_studies_client_logo_id_media_id_fk` FOREIGN KEY (`client_logo_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `case_studies` ADD CONSTRAINT `case_studies_featured_image_id_media_id_fk` FOREIGN KEY (`featured_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `case_studies` ADD CONSTRAINT `case_studies_author_id_users_id_fk` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `case_studies` ADD CONSTRAINT `case_studies_og_image_id_media_id_fk` FOREIGN KEY (`og_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_categories` ADD CONSTRAINT `product_categories_parent_id_product_categories_id_fk` FOREIGN KEY (`parent_id`) REFERENCES `product_categories`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_categories` ADD CONSTRAINT `product_categories_image_id_media_id_fk` FOREIGN KEY (`image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_categories` ADD CONSTRAINT `product_categories_author_id_users_id_fk` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_categories` ADD CONSTRAINT `product_categories_og_image_id_media_id_fk` FOREIGN KEY (`og_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_extra_categories` ADD CONSTRAINT `product_extra_categories_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_extra_categories` ADD CONSTRAINT `product_extra_categories_category_id_product_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `product_categories`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_category_id_product_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `product_categories`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_author_id_users_id_fk` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_og_image_id_media_id_fk` FOREIGN KEY (`og_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `enquiries` ADD CONSTRAINT `enquiries_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_events` ADD CONSTRAINT `lead_events_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `media` ADD CONSTRAINT `media_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pages` ADD CONSTRAINT `pages_parent_id_pages_id_fk` FOREIGN KEY (`parent_id`) REFERENCES `pages`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pages` ADD CONSTRAINT `pages_hero_image_id_media_id_fk` FOREIGN KEY (`hero_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pages` ADD CONSTRAINT `pages_author_id_users_id_fk` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pages` ADD CONSTRAINT `pages_og_image_id_media_id_fk` FOREIGN KEY (`og_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `settings` ADD CONSTRAINT `settings_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `password_reset_tokens` ADD CONSTRAINT `password_reset_tokens_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `audit_log_entity_idx` ON `audit_log` (`entity`,`entity_id`);--> statement-breakpoint
CREATE INDEX `audit_log_user_id_idx` ON `audit_log` (`user_id`);--> statement-breakpoint
CREATE INDEX `audit_log_created_at_idx` ON `audit_log` (`created_at`);--> statement-breakpoint
CREATE INDEX `case_studies_status_published_idx` ON `case_studies` (`status`,`published_at`);--> statement-breakpoint
CREATE INDEX `case_studies_featured_sort_idx` ON `case_studies` (`featured`,`sort_order`);--> statement-breakpoint
CREATE INDEX `case_studies_deleted_at_idx` ON `case_studies` (`deleted_at`);--> statement-breakpoint
CREATE INDEX `product_categories_parent_id_idx` ON `product_categories` (`parent_id`);--> statement-breakpoint
CREATE INDEX `product_categories_status_published_idx` ON `product_categories` (`status`,`published_at`);--> statement-breakpoint
CREATE INDEX `product_categories_deleted_at_idx` ON `product_categories` (`deleted_at`);--> statement-breakpoint
CREATE INDEX `product_extra_categories_category_id_idx` ON `product_extra_categories` (`category_id`);--> statement-breakpoint
CREATE INDEX `products_category_id_idx` ON `products` (`category_id`);--> statement-breakpoint
CREATE INDEX `products_status_published_idx` ON `products` (`status`,`published_at`);--> statement-breakpoint
CREATE INDEX `products_featured_sort_idx` ON `products` (`featured`,`sort_order`);--> statement-breakpoint
CREATE INDEX `products_deleted_at_idx` ON `products` (`deleted_at`);--> statement-breakpoint
CREATE INDEX `enquiries_status_created_idx` ON `enquiries` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `enquiries_product_id_idx` ON `enquiries` (`product_id`);--> statement-breakpoint
CREATE INDEX `enquiries_ip_hash_idx` ON `enquiries` (`ip_hash`);--> statement-breakpoint
CREATE INDEX `lead_events_type_created_idx` ON `lead_events` (`type`,`created_at`);--> statement-breakpoint
CREATE INDEX `lead_events_product_id_idx` ON `lead_events` (`product_id`);--> statement-breakpoint
CREATE INDEX `media_mime_idx` ON `media` (`mime`);--> statement-breakpoint
CREATE INDEX `media_created_by_idx` ON `media` (`created_by`);--> statement-breakpoint
CREATE INDEX `pages_status_published_idx` ON `pages` (`status`,`published_at`);--> statement-breakpoint
CREATE INDEX `pages_parent_id_idx` ON `pages` (`parent_id`);--> statement-breakpoint
CREATE INDEX `pages_deleted_at_idx` ON `pages` (`deleted_at`);--> statement-breakpoint
CREATE INDEX `password_reset_tokens_user_id_idx` ON `password_reset_tokens` (`user_id`);--> statement-breakpoint
CREATE INDEX `sessions_user_id_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `sessions_expires_at_idx` ON `sessions` (`expires_at`);