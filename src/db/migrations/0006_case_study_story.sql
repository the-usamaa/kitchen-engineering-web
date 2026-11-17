ALTER TABLE `case_studies` ADD `chapters` json DEFAULT (json_array()) NOT NULL;--> statement-breakpoint
ALTER TABLE `case_studies` ADD `before_image_id` int;--> statement-breakpoint
ALTER TABLE `case_studies` ADD `after_image_id` int;--> statement-breakpoint
ALTER TABLE `case_studies` ADD CONSTRAINT `case_studies_before_image_id_media_id_fk` FOREIGN KEY (`before_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `case_studies` ADD CONSTRAINT `case_studies_after_image_id_media_id_fk` FOREIGN KEY (`after_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;