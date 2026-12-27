ALTER TABLE `watch_members`
  ADD COLUMN `purchaseTier` varchar(32);
--> statement-breakpoint
ALTER TABLE `watch_payment_notifications`
  ADD COLUMN `purchaseTier` varchar(32);
