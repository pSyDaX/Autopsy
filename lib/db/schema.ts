import { pgTable, uuid, text, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";

// 1. Users
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  githubId: text("github_id").notNull().unique(),
  username: text("username").notNull(),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 2. Repositories
export const repositories = pgTable("repositories", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  githubRepoId: text("github_repo_id"),
  owner: text("owner").notNull(),
  name: text("name").notNull(),
  fullName: text("full_name").notNull(),
  installationId: text("installation_id"),
  defaultBranch: text("default_branch").default("main"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 3. API Monitors
export const apiMonitors = pgTable("api_monitors", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  repositoryId: uuid("repository_id").references(() => repositories.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  baseUrl: text("base_url").notNull(),
  endpoint: text("endpoint").notNull(),
  method: text("method").notNull().default("GET"), // 'GET' | 'POST'
  pathParams: jsonb("path_params"),
  queryParams: jsonb("query_params"),
  additionalHeaders: jsonb("additional_headers"),
  authType: text("auth_type").notNull().default("none"), // 'none' | 'api_key' | 'bearer'
  authHeaderName: text("auth_header_name"),
  discoverySource: text("discovery_source").default("manual"), // 'scan' | 'manual' | 'sandbox'
  discoveryConfidence: text("discovery_confidence"), // 'high' | 'medium' | 'low'
  monitoringEnabled: boolean("monitoring_enabled").default(true).notNull(),
  intervalMinutes: integer("interval_minutes").default(5).notNull(),
  lastCheckedAt: timestamp("last_checked_at"),
  lastStatus: text("last_status").default("pending"), // 'healthy' | 'incident' | 'error' | 'pending'
  activeBaselineId: uuid("active_baseline_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 4. API Credentials (stored isolated and encrypted, never joined by default)
export const apiCredentials = pgTable("api_credentials", {
  id: uuid("id").primaryKey().defaultRandom(),
  monitorId: uuid("monitor_id")
    .references(() => apiMonitors.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  encryptedValue: text("encrypted_value").notNull(), // "iv:tag:ciphertext"
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 5. Baselines
export const baselines = pgTable("baselines", {
  id: uuid("id").primaryKey().defaultRandom(),
  monitorId: uuid("monitor_id")
    .references(() => apiMonitors.id, { onDelete: "cascade" })
    .notNull(),
  responseBody: jsonb("response_body").notNull(),
  structureSummary: jsonb("structure_summary").notNull(),
  captureMethod: text("capture_method").notNull().default("live"), // 'live' | 'sample'
  capturedAt: timestamp("captured_at").defaultNow().notNull(),
});

// 6. Incidents
export const incidents = pgTable("incidents", {
  id: uuid("id").primaryKey().defaultRandom(),
  monitorId: uuid("monitor_id")
    .references(() => apiMonitors.id, { onDelete: "cascade" })
    .notNull(),
  baselineId: uuid("baseline_id").references(() => baselines.id, { onDelete: "set null" }),
  severity: text("severity").notNull(), // 'low' | 'medium' | 'high' | 'critical'
  diff: jsonb("diff").notNull(), // DiffResult
  isSimulation: boolean("is_simulation").default(false).notNull(),
  status: text("status").notNull().default("open"), // 'open' | 'investigating' | 'resolved'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 7. Autopsy Reports
export const autopsyReports = pgTable("autopsy_reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  incidentId: uuid("incident_id")
    .references(() => incidents.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  whatChanged: text("what_changed").notNull(),
  applicationImpact: jsonb("application_impact").notNull(), // AffectedFile[]
  failurePath: jsonb("failure_path").notNull(), // FailureStep[]
  rootCause: text("root_cause").notNull(),
  recommendedFix: text("recommended_fix").notNull(),
  proposedPatch: text("proposed_patch"),
  confidence: text("confidence").notNull(), // 'high' | 'medium' | 'low'
  confidenceEvidence: jsonb("confidence_evidence").notNull(), // string[]
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

// 8. Pipeline Events — persisted progress stages for Vercel-compatible polling
// Replaces in-memory Socket.IO event bus for cross-function progress visibility.
// Each row represents one named stage update for a given incident.
export const pipelineEvents = pgTable("pipeline_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  incidentId: uuid("incident_id")
    .references(() => incidents.id, { onDelete: "cascade" })
    .notNull(),
  monitorId: uuid("monitor_id")
    .references(() => apiMonitors.id, { onDelete: "cascade" })
    .notNull(),
  stage: text("stage").notNull(), // 'started' | 'diff' | 'incident' | 'impact' | 'gemini' | 'complete'
  status: text("status").notNull(), // 'running' | 'done' | 'failed' | 'skipped'
  detail: text("detail"),
  payload: jsonb("payload"), // arbitrary per-stage data (diff changes, affected files, etc.)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Repository = typeof repositories.$inferSelect;
export type ApiMonitor = typeof apiMonitors.$inferSelect;
export type Baseline = typeof baselines.$inferSelect;
export type Incident = typeof incidents.$inferSelect;
export type AutopsyReport = typeof autopsyReports.$inferSelect;
export type PipelineEvent = typeof pipelineEvents.$inferSelect;

// 9. Organizations — companies/teams using API Autopsy
export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  plan: text("plan").notNull().default("free"), // 'free' | 'pro' | 'enterprise'
  status: text("status").notNull().default("active"), // 'active' | "paused" | "past_due"
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  trialEndsAt: timestamp("trial_ends_at"),
  settings: jsonb("settings").default("{}"), // per-organization features flags
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 10. Organization Members — links users to organizations with roles
export const organizationMembers = pgTable("organization_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  role: text("role").notNull().default("member"), // 'owner' | 'admin' | 'member'
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
  invitedAt: timestamp("invited_at"),
  status: text("status").notNull().default("active"), // 'active' | "invited" | "removed"
});

// 11. Subscriptions — Stripe billing integration
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  stripeCustomerId: text("stripe_customer_id").notNull(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull(),
  plan: text("plan").notNull().default("free"), // 'free' | 'pro' | 'enterprise'
  status: text("status").notNull().default("pending"), // 'pending' | 'active' | 'canceled' | 'past_due'
  quantity: integer("quantity").default(1),
  trialStart: timestamp("trial_start"),
  trialEnd: timestamp("trial_end"),
  currentPeriodStart: timestamp("current_period_start").defaultNow().notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  cancelAt: timestamp("cancel_at"),
  canceledAt: timestamp("canceled_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Update type exports
export type Organization = typeof organizations.$inferSelect;
export type NewOrganization = typeof organizations.$inferInsert;
export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type NewOrganizationMember = typeof organizationMembers.$inferInsert;
export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;
