ALTER TABLE `blog_posts` ADD `secondary_keywords` text;--> statement-breakpoint
ALTER TABLE `case_studies` ADD `secondary_keywords` text;--> statement-breakpoint
ALTER TABLE `product_categories` ADD `secondary_keywords` text;--> statement-breakpoint
ALTER TABLE `products` ADD `secondary_keywords` text;--> statement-breakpoint
ALTER TABLE `pages` ADD `featured_image_id` int;--> statement-breakpoint
ALTER TABLE `pages` ADD `secondary_keywords` text;--> statement-breakpoint
ALTER TABLE `pages` ADD CONSTRAINT `pages_featured_image_id_media_id_fk` FOREIGN KEY (`featured_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;