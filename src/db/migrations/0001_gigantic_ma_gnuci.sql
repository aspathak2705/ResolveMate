ALTER TABLE "tickets" ADD COLUMN "desired_resolution" text;--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "idempotency_key" varchar(128);--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "confirmation_email_status" varchar(32) DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "confirmation_email_id" varchar(128);--> statement-breakpoint
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_idempotency_key_unique" UNIQUE("idempotency_key");