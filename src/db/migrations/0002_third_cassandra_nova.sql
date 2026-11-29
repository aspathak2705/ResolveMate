ALTER TABLE "investigation_responses" ADD COLUMN "response_id" varchar(128);--> statement-breakpoint
ALTER TABLE "investigation_responses" ADD COLUMN "recommended_action" text;--> statement-breakpoint
ALTER TABLE "investigation_responses" ADD COLUMN "requires_followup" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "investigation_responses" ADD COLUMN "next_department_id" varchar(128);--> statement-breakpoint
ALTER TABLE "investigation_responses" ADD COLUMN "raw_form_payload" jsonb DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "dependencies" jsonb DEFAULT '[]'::jsonb;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "deadline_sla_hours" integer DEFAULT 24;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "email_notification_status" varchar(32) DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "email_notification_id" varchar(128);--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "investigation_plan" jsonb;--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "investigation_status" varchar(64) DEFAULT 'not_started';--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "escalation_reason" text;--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "escalated_supervisor_id" varchar(128);--> statement-breakpoint
ALTER TABLE "investigation_responses" ADD CONSTRAINT "investigation_responses_response_id_unique" UNIQUE("response_id");