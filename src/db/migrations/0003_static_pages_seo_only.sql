-- Static pages are coded (DECISIONS: static pages). Privacy and Terms become coded pages;
-- every other generic page is removed, and any that was ever published answers 410.
UPDATE `pages` SET `key` = 'privacy', `kind` = 'coded' WHERE `kind` = 'generic' AND `slug` = 'privacy-policy' AND `deleted_at` IS NULL;--> statement-breakpoint
UPDATE `pages` SET `key` = 'terms', `kind` = 'coded' WHERE `kind` = 'generic' AND `slug` = 'terms' AND `deleted_at` IS NULL;--> statement-breakpoint
UPDATE `redirects` AS r JOIN (SELECT CASE WHEN pp.`slug` IS NULL THEN CONCAT('/', p.`slug`) ELSE CONCAT('/', pp.`slug`, '/', p.`slug`) END AS `path` FROM `pages` AS p LEFT JOIN `pages` AS pp ON pp.`id` = p.`parent_id` WHERE p.`kind` = 'generic' AND p.`published_at` IS NOT NULL) AS gone ON r.`to_path` = gone.`path` SET r.`to_path` = NULL, r.`status_code` = 410;--> statement-breakpoint
INSERT INTO `redirects` (`from_path`, `to_path`, `status_code`, `automatic`) SELECT CASE WHEN pp.`slug` IS NULL THEN CONCAT('/', p.`slug`) ELSE CONCAT('/', pp.`slug`, '/', p.`slug`) END, NULL, 410, true FROM `pages` AS p LEFT JOIN `pages` AS pp ON pp.`id` = p.`parent_id` WHERE p.`kind` = 'generic' AND p.`published_at` IS NOT NULL ON DUPLICATE KEY UPDATE `to_path` = NULL, `status_code` = 410, `automatic` = true;--> statement-breakpoint
DELETE FROM `pages` WHERE `kind` = 'generic';--> statement-breakpoint
ALTER TABLE `pages` DROP FOREIGN KEY `pages_parent_id_pages_id_fk`;
--> statement-breakpoint
ALTER TABLE `pages` DROP FOREIGN KEY `pages_hero_image_id_media_id_fk`;
--> statement-breakpoint
DROP INDEX `pages_parent_id_idx` ON `pages`;--> statement-breakpoint
ALTER TABLE `pages` MODIFY COLUMN `key` varchar(32) NOT NULL;--> statement-breakpoint
ALTER TABLE `pages` DROP COLUMN `kind`;--> statement-breakpoint
ALTER TABLE `pages` DROP COLUMN `parent_id`;--> statement-breakpoint
ALTER TABLE `pages` DROP COLUMN `hero_heading`;--> statement-breakpoint
ALTER TABLE `pages` DROP COLUMN `hero_subheading`;--> statement-breakpoint
ALTER TABLE `pages` DROP COLUMN `hero_image_id`;--> statement-breakpoint
ALTER TABLE `pages` DROP COLUMN `sections`;--> statement-breakpoint
ALTER TABLE `pages` DROP COLUMN `fields`;