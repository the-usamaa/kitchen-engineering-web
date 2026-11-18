CREATE TABLE `blog_posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` text NOT NULL,
	`slug` varchar(200) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'draft',
	`published_at` datetime(3),
	`scheduled_for` datetime(3),
	`deleted_at` datetime(3),
	`excerpt` text,
	`body` mediumtext,
	`category` text,
	`tags` json NOT NULL DEFAULT (json_array()),
	`featured_image_id` int,
	`author_name` text,
	`related_post_ids` json NOT NULL DEFAULT (json_array()),
	`featured` boolean NOT NULL DEFAULT false,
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
	CONSTRAINT `blog_posts_id` PRIMARY KEY(`id`),
	CONSTRAINT `blog_posts_slug_idx` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `blog_posts` ADD CONSTRAINT `blog_posts_featured_image_id_media_id_fk` FOREIGN KEY (`featured_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `blog_posts` ADD CONSTRAINT `blog_posts_author_id_users_id_fk` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `blog_posts` ADD CONSTRAINT `blog_posts_og_image_id_media_id_fk` FOREIGN KEY (`og_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `blog_posts_status_published_idx` ON `blog_posts` (`status`,`published_at`);--> statement-breakpoint
CREATE INDEX `blog_posts_deleted_at_idx` ON `blog_posts` (`deleted_at`);