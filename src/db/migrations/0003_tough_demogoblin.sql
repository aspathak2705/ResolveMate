ALTER TABLE "actions" ADD COLUMN "idempotency_key" varchar(128);--> statement-breakpoint
ALTER TABLE "actions" ADD COLUMN "verification_status" varchar(32) DEFAULT 'unverified';--> statement-breakpoint
ALTER TABLE "actions" ADD COLUMN "verification_details" jsonb DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "actions" ADD COLUMN "provider_reference" varchar(128);--> statement-breakpoint
ALTER TABLE "actions" ADD COLUMN "executed_by" varchar(128);--> statement-breakpoint
ALTER TABLE "actions" ADD COLUMN "cancelled_at" timestamp;--> statement-breakpoint
ALTER TABLE "actions" ADD COLUMN "cancelled_by" varchar(128);--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "resolution_status" varchar(64) DEFAULT 'unresolved';--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "resolution_outcome" text;--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "resolved_at" timestamp;--> statement-breakpoint
ALTER TABLE "actions" ADD CONSTRAINT "actions_idempotency_key_unique" UNIQUE("idempotency_key");