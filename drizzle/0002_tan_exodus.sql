CREATE TABLE `campaign_payouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`campaignId` int NOT NULL,
	`artistId` int NOT NULL,
	`applicationId` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`platformFee` decimal(10,2) NOT NULL DEFAULT '0',
	`status` enum('pending','completed','failed') NOT NULL DEFAULT 'pending',
	`stripeTransferId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `campaign_payouts_id` PRIMARY KEY(`id`)
);
