CREATE TABLE IF NOT EXISTS "actions" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"ticket_id" varchar(128) NOT NULL,
	"action_type" varchar(64) NOT NULL,
	"description" text NOT NULL,
	"amount" integer DEFAULT 0,
	"currency" varchar(10) DEFAULT 'USD',
	"status" varchar(32) DEFAULT 'proposed',
	"execution_payload" jsonb DEFAULT '{}'::jsonb,
	"executed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "approvals" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"ticket_id" varchar(128) NOT NULL,
	"action_id" varchar(128) NOT NULL,
	"requested_by_employee_id" varchar(128),
	"supervisor_id" varchar(128),
	"status" varchar(32) DEFAULT 'pending',
	"reason" text,
	"supervisor_notes" text,
	"decided_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "audit_history" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"entity_type" varchar(64) NOT NULL,
	"entity_id" varchar(128) NOT NULL,
	"action" varchar(64) NOT NULL,
	"user_id" varchar(128),
	"user_role" varchar(32),
	"ip_address" varchar(64),
	"before_state" jsonb,
	"after_state" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "company_policies" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"code" varchar(64) NOT NULL,
	"title" varchar(255) NOT NULL,
	"category" varchar(64) NOT NULL,
	"department_id" varchar(128) NOT NULL,
	"content" text NOT NULL,
	"max_refund_amount" integer DEFAULT 0,
	"requires_supervisor_approval" boolean DEFAULT false,
	"sla_hours" integer DEFAULT 24,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "company_policies_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "departments" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"code" varchar(32) NOT NULL,
	"description" text NOT NULL,
	"head_employee_id" varchar(128),
	"sla_hours" integer DEFAULT 24 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "departments_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "employees" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"employee_id" varchar(64) NOT NULL,
	"full_name" varchar(255) NOT NULL,
	"work_email" varchar(255) NOT NULL,
	"designation" varchar(255) NOT NULL,
	"department_id" varchar(128) NOT NULL,
	"manager_id" varchar(128),
	"supervisor_id" varchar(128),
	"responsibilities" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"skills" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"availability_status" varchar(64) DEFAULT 'available' NOT NULL,
	"active_status" boolean DEFAULT true NOT NULL,
	"user_id" varchar(128),
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "employees_employee_id_unique" UNIQUE("employee_id"),
	CONSTRAINT "employees_work_email_unique" UNIQUE("work_email")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "investigation_responses" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"task_id" varchar(128) NOT NULL,
	"ticket_id" varchar(128) NOT NULL,
	"employee_id" varchar(128) NOT NULL,
	"finding_summary" text NOT NULL,
	"root_cause_category" varchar(128) NOT NULL,
	"fault_attribution" varchar(128) NOT NULL,
	"evidence_attachments" jsonb DEFAULT '[]'::jsonb,
	"is_internal_only" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tasks" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"ticket_id" varchar(128) NOT NULL,
	"department_id" varchar(128) NOT NULL,
	"assigned_employee_id" varchar(128),
	"title" varchar(255) NOT NULL,
	"instructions" text NOT NULL,
	"task_type" varchar(64) NOT NULL,
	"status" varchar(32) DEFAULT 'pending' NOT NULL,
	"priority" varchar(32) DEFAULT 'normal' NOT NULL,
	"due_at" timestamp,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "ticket_events" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"ticket_id" varchar(128) NOT NULL,
	"event_type" varchar(64) NOT NULL,
	"actor_type" varchar(32) DEFAULT 'system' NOT NULL,
	"actor_id" varchar(128),
	"actor_name" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"detail" text,
	"is_customer_visible" boolean DEFAULT false NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tickets" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"ticket_number" varchar(64) NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"customer_id" varchar(128) NOT NULL,
	"customer_email" varchar(255) NOT NULL,
	"customer_name" varchar(255) NOT NULL,
	"order_number" varchar(64) NOT NULL,
	"category" varchar(128) NOT NULL,
	"priority" varchar(32) DEFAULT 'medium' NOT NULL,
	"status" varchar(64) DEFAULT 'submitted' NOT NULL,
	"assigned_department_id" varchar(128),
	"assigned_employee_id" varchar(128),
	"ai_confidence_score" integer DEFAULT 85,
	"ai_summary" text,
	"is_confidential" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tickets_ticket_number_unique" UNIQUE("ticket_number")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"role" varchar(32) DEFAULT 'customer' NOT NULL,
	"password_hash" text NOT NULL,
	"avatar_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "actions" ADD CONSTRAINT "actions_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "approvals" ADD CONSTRAINT "approvals_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "approvals" ADD CONSTRAINT "approvals_action_id_actions_id_fk" FOREIGN KEY ("action_id") REFERENCES "public"."actions"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "approvals" ADD CONSTRAINT "approvals_requested_by_employee_id_employees_id_fk" FOREIGN KEY ("requested_by_employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "approvals" ADD CONSTRAINT "approvals_supervisor_id_employees_id_fk" FOREIGN KEY ("supervisor_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "company_policies" ADD CONSTRAINT "company_policies_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "employees" ADD CONSTRAINT "employees_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "employees" ADD CONSTRAINT "employees_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "investigation_responses" ADD CONSTRAINT "investigation_responses_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "investigation_responses" ADD CONSTRAINT "investigation_responses_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "investigation_responses" ADD CONSTRAINT "investigation_responses_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "tasks" ADD CONSTRAINT "tasks_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "tasks" ADD CONSTRAINT "tasks_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assigned_employee_id_employees_id_fk" FOREIGN KEY ("assigned_employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "ticket_events" ADD CONSTRAINT "ticket_events_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "tickets" ADD CONSTRAINT "tickets_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "tickets" ADD CONSTRAINT "tickets_assigned_department_id_departments_id_fk" FOREIGN KEY ("assigned_department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "tickets" ADD CONSTRAINT "tickets_assigned_employee_id_employees_id_fk" FOREIGN KEY ("assigned_employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "actions_ticket_id_idx" ON "actions" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "actions_status_idx" ON "actions" USING btree ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "approvals_ticket_id_idx" ON "approvals" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "approvals_action_id_idx" ON "approvals" USING btree ("action_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "approvals_status_idx" ON "approvals" USING btree ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "audit_history_entity_idx" ON "audit_history" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "policies_code_idx" ON "company_policies" USING btree ("code");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "policies_department_id_idx" ON "company_policies" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "departments_code_idx" ON "departments" USING btree ("code");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "employees_employee_id_idx" ON "employees" USING btree ("employee_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "employees_department_id_idx" ON "employees" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "employees_availability_idx" ON "employees" USING btree ("availability_status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "employees_manager_id_idx" ON "employees" USING btree ("manager_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "inv_resp_task_id_idx" ON "investigation_responses" USING btree ("task_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "inv_resp_ticket_id_idx" ON "investigation_responses" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "tasks_ticket_id_idx" ON "tasks" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "tasks_employee_id_idx" ON "tasks" USING btree ("assigned_employee_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "tasks_status_idx" ON "tasks" USING btree ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "ticket_events_ticket_id_idx" ON "ticket_events" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "ticket_events_customer_visible_idx" ON "ticket_events" USING btree ("is_customer_visible");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "tickets_number_idx" ON "tickets" USING btree ("ticket_number");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "tickets_customer_id_idx" ON "tickets" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "tickets_status_idx" ON "tickets" USING btree ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "tickets_department_id_idx" ON "tickets" USING btree ("assigned_department_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "users_role_idx" ON "users" USING btree ("role");