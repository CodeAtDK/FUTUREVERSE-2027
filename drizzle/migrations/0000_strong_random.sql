CREATE TABLE `admin_users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`last_login_at` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_email_idx` ON `admin_users` (`email`);--> statement-breakpoint
CREATE TABLE `answers` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`question_id` text NOT NULL,
	`selected_option_id` text,
	`response_payload_json` text,
	`question_served_at` text NOT NULL,
	`answered_at` text,
	`is_within_time_limit` integer DEFAULT true NOT NULL,
	`points_awarded` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `game_sessions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `answers_session_question_idx` ON `answers` (`session_id`,`question_id`);--> statement-breakpoint
CREATE INDEX `answers_session_idx` ON `answers` (`session_id`);--> statement-breakpoint
CREATE TABLE `colleges` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`normalized_name` text NOT NULL,
	`city` text NOT NULL,
	`state` text NOT NULL,
	`is_verified` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `colleges_normalized_name_idx` ON `colleges` (`normalized_name`);--> statement-breakpoint
CREATE TABLE `consents` (
	`id` text PRIMARY KEY NOT NULL,
	`player_id` text NOT NULL,
	`interest_scope` text NOT NULL,
	`partner_id` text,
	`intended_contact_method_shown` text NOT NULL,
	`permitted_fields_json` text NOT NULL,
	`consent_given` integer DEFAULT false NOT NULL,
	`consented_at` text NOT NULL,
	`withdrawn_at` text,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`partner_id`) REFERENCES `partners`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `consents_player_idx` ON `consents` (`player_id`);--> statement-breakpoint
CREATE INDEX `consents_given_idx` ON `consents` (`consent_given`);--> statement-breakpoint
CREATE TABLE `future_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`player_id` text NOT NULL,
	`archetype_title` text NOT NULL,
	`archetype_code` text NOT NULL,
	`summary` text NOT NULL,
	`traits_json` text NOT NULL,
	`recommended_tracks_json` text NOT NULL,
	`certificate_code` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `game_sessions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `future_profiles_player_idx` ON `future_profiles` (`player_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `future_profiles_cert_code_idx` ON `future_profiles` (`certificate_code`);--> statement-breakpoint
CREATE TABLE `game_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`player_id` text NOT NULL,
	`status` text DEFAULT 'in_progress' NOT NULL,
	`current_level` integer DEFAULT 1 NOT NULL,
	`question_order_json` text NOT NULL,
	`started_at` text NOT NULL,
	`completed_at` text,
	`duration_seconds` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `game_sessions_player_unique_idx` ON `game_sessions` (`player_id`);--> statement-breakpoint
CREATE INDEX `game_sessions_status_idx` ON `game_sessions` (`status`);--> statement-breakpoint
CREATE TABLE `partners` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`region_scope` text NOT NULL,
	`intended_contact_method` text NOT NULL,
	`privacy_summary` text NOT NULL,
	`website_url` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`player_code` text NOT NULL,
	`full_name` text NOT NULL,
	`nickname` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`password_hash` text NOT NULL,
	`college_id` text NOT NULL,
	`degree` text NOT NULL,
	`graduation_year` integer NOT NULL,
	`verification_status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`college_id`) REFERENCES `colleges`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_email_idx` ON `players` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `players_code_idx` ON `players` (`player_code`);--> statement-breakpoint
CREATE INDEX `players_college_idx` ON `players` (`college_id`);--> statement-breakpoint
CREATE TABLE `prizes` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`tier` text NOT NULL,
	`reward_description` text NOT NULL,
	`winner_player_id` text,
	`winner_college_id` text,
	`verification_status` text DEFAULT 'pending' NOT NULL,
	`verified_by_admin_id` text,
	`notes` text,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`winner_player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`winner_college_id`) REFERENCES `colleges`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`level` integer NOT NULL,
	`type` text NOT NULL,
	`prompt` text NOT NULL,
	`scenario_context` text,
	`options_json` text NOT NULL,
	`time_limit_seconds` integer,
	`is_active` integer DEFAULT true NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `questions_level_active_idx` ON `questions` (`level`,`is_active`);--> statement-breakpoint
CREATE TABLE `referrals` (
	`id` text PRIMARY KEY NOT NULL,
	`consent_id` text NOT NULL,
	`player_id` text NOT NULL,
	`partner_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`notes` text,
	`updated_by_admin_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`consent_id`) REFERENCES `consents`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`partner_id`) REFERENCES `partners`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `referrals_consent_partner_idx` ON `referrals` (`consent_id`,`partner_id`);--> statement-breakpoint
CREATE INDEX `referrals_partner_status_idx` ON `referrals` (`partner_id`,`status`);--> statement-breakpoint
CREATE TABLE `scores` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`player_id` text NOT NULL,
	`college_id` text NOT NULL,
	`level1_score` integer DEFAULT 0 NOT NULL,
	`level2_score` integer DEFAULT 0 NOT NULL,
	`level3_score` integer DEFAULT 0 NOT NULL,
	`level4_score` integer DEFAULT 0 NOT NULL,
	`level5_score` integer DEFAULT 0 NOT NULL,
	`total_score` integer DEFAULT 0 NOT NULL,
	`duration_seconds` integer DEFAULT 0 NOT NULL,
	`is_eligible` integer DEFAULT true NOT NULL,
	`calculated_at` text NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `game_sessions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`college_id`) REFERENCES `colleges`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `scores_session_idx` ON `scores` (`session_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `scores_player_idx` ON `scores` (`player_id`);--> statement-breakpoint
CREATE INDEX `scores_leaderboard_idx` ON `scores` (`is_eligible`,`total_score`,`duration_seconds`);--> statement-breakpoint
CREATE INDEX `scores_college_rank_idx` ON `scores` (`college_id`,`is_eligible`,`total_score`);