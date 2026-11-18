ALTER TABLE `case_studies` ADD `testimonial_video_url` text;--> statement-breakpoint
ALTER TABLE `case_studies` ADD `testimonial_image_id` int;--> statement-breakpoint
ALTER TABLE `case_studies` ADD CONSTRAINT `case_studies_testimonial_image_id_media_id_fk` FOREIGN KEY (`testimonial_image_id`) REFERENCES `media`(`id`) ON DELETE set null ON UPDATE no action;