ALTER TABLE `enquiries` MODIFY COLUMN `email` varchar(254);--> statement-breakpoint
ALTER TABLE `products` ADD `overview_heading` varchar(120);--> statement-breakpoint
ALTER TABLE `products` ADD `overview_intro` text;--> statement-breakpoint
ALTER TABLE `products` ADD `width_mm` int;--> statement-breakpoint
ALTER TABLE `products` ADD `depth_mm` int;--> statement-breakpoint
ALTER TABLE `products` ADD `height_mm` int;--> statement-breakpoint
ALTER TABLE `products` ADD `weight_kg` int;--> statement-breakpoint
ALTER TABLE `products` ADD `dimension_image_id` int;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `need` varchar(32);--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_dimension_image_id_media_id_fk` FOREIGN KEY (`dimension_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;