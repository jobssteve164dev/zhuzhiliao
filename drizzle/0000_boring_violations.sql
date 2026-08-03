CREATE TABLE `visitors` (
	`visitor_id` text PRIMARY KEY NOT NULL,
	`first_seen` integer DEFAULT (unixepoch()) NOT NULL,
	`last_seen` integer DEFAULT (unixepoch()) NOT NULL
);
