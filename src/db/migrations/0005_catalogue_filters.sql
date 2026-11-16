ALTER TABLE `products` ADD `business_types` json DEFAULT (json_array()) NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `power_source` varchar(32);