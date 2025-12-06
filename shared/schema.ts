import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, timestamp, integer, jsonb, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").default("admin").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const technicians = pgTable("technicians", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  specialization: text("specialization"),
  status: text("status").notNull().default("Available"),
  jobsCompleted: integer("jobs_completed").default(0).notNull(),
  rating: integer("rating").default(5),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTechnicianSchema = createInsertSchema(technicians).omit({ 
  id: true, 
  createdAt: true,
  jobsCompleted: true,
});

export type InsertTechnician = z.infer<typeof insertTechnicianSchema>;
export type Technician = typeof technicians.$inferSelect;

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  username: text("username").unique(),
  password: text("password"),
  status: text("status").notNull().default("Active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

export const vehicles = pgTable("vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  make: text("make").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  plate: text("plate").notNull().unique(),
  color: text("color").notNull(),
  isHybrid: boolean("is_hybrid").default(false).notNull(),
  mileage: integer("mileage").default(0),
  vin: text("vin"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertVehicleSchema = createInsertSchema(vehicles).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehicles.$inferSelect;

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  technicianId: varchar("technician_id").references(() => technicians.id),
  status: text("status").notNull().default("Checked In"),
  checkInDate: timestamp("check_in_date").defaultNow().notNull(),
  estimatedCompletion: timestamp("estimated_completion"),
  completionDate: timestamp("completion_date"),
  checkOutDate: timestamp("check_out_date"), // When vehicle left the workshop
  notes: text("notes"),
  priority: text("priority").default("Normal"),
  progress: integer("progress").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertJobSchema = createInsertSchema(jobs).omit({ 
  id: true, 
  createdAt: true,
  checkInDate: true,
});

export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;

export const jobTimeline = pgTable("job_timeline", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  status: text("status").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  technicianId: varchar("technician_id").references(() => technicians.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertJobTimelineSchema = createInsertSchema(jobTimeline).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertJobTimeline = z.infer<typeof insertJobTimelineSchema>;
export type JobTimeline = typeof jobTimeline.$inferSelect;

export const inspections = pgTable("inspections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  inspectionType: text("inspection_type").notNull(),
  data: jsonb("data").notNull(),
  overallScore: integer("overall_score"),
  technicianId: varchar("technician_id").references(() => technicians.id),
  signature: text("signature"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInspectionSchema = createInsertSchema(inspections).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertInspection = z.infer<typeof insertInspectionSchema>;
export type Inspection = typeof inspections.$inferSelect;

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  subtotal: integer("subtotal").notNull(),
  taxRate: integer("tax_rate").default(0),
  taxAmount: integer("tax_amount").default(0),
  discountType: text("discount_type").default("none"), // none, percentage, amount
  discountValue: integer("discount_value").default(0), // The entered value (percentage or fixed amount)
  discountAmount: integer("discount_amount").default(0), // The calculated discount amount in currency
  amount: integer("amount").notNull(), // Final total after discount
  status: text("status").notNull().default("Unpaid"),
  items: jsonb("items").notNull(),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;

export const inventory = pgTable("inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  sku: text("sku").notNull().unique(),
  category: text("category").notNull(),
  quantity: integer("quantity").notNull().default(0),
  minQuantity: integer("min_quantity").notNull().default(5),
  unitPrice: integer("unit_price").notNull(),
  supplier: text("supplier"),
  location: text("location"),
  lastRestocked: timestamp("last_restocked"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInventorySchema = createInsertSchema(inventory).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertInventory = z.infer<typeof insertInventorySchema>;
export type Inventory = typeof inventory.$inferSelect;

export const inventoryUsage = pgTable("inventory_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  inventoryId: varchar("inventory_id").notNull().references(() => inventory.id, { onDelete: "cascade" }),
  jobId: varchar("job_id").references(() => jobs.id),
  quantity: integer("quantity").notNull(),
  usageType: text("usage_type").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInventoryUsageSchema = createInsertSchema(inventoryUsage).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertInventoryUsage = z.infer<typeof insertInventoryUsageSchema>;
export type InventoryUsage = typeof inventoryUsage.$inferSelect;

export const vehicleStickers = pgTable("vehicle_stickers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  qrCode: text("qr_code").notNull().unique(),
  healthScore: integer("health_score"),
  lastInspectionId: varchar("last_inspection_id").references(() => inspections.id),
  validUntil: timestamp("valid_until"),
  status: text("status").notNull().default("Active"),
  certificationFee: integer("certification_fee").default(500),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertVehicleStickerSchema = createInsertSchema(vehicleStickers).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertVehicleSticker = z.infer<typeof insertVehicleStickerSchema>;
export type VehicleSticker = typeof vehicleStickers.$inferSelect;

// Job Followups - for remaining work and followup items with duration
export const jobFollowups = pgTable("job_followups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  inspectionId: varchar("inspection_id").references(() => inspections.id),
  category: text("category").notNull(), // e.g., "Remaining Work", "Followup", "Recommendation"
  description: text("description").notNull(),
  recommendedAction: text("recommended_action"),
  urgency: text("urgency").notNull().default("Normal"), // Low, Normal, High, Critical
  baseDate: timestamp("base_date").defaultNow().notNull(),
  resolutionDays: integer("resolution_days").notNull().default(30), // Days to resolve
  followupDays: integer("followup_days").notNull().default(7), // Days before sending reminder
  status: text("status").notNull().default("Open"), // Open, Reminded, Completed, Cancelled
  reminderSent: boolean("reminder_sent").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertJobFollowupSchema = createInsertSchema(jobFollowups).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertJobFollowup = z.infer<typeof insertJobFollowupSchema>;
export type JobFollowup = typeof jobFollowups.$inferSelect;

// Service Reminders with WhatsApp delivery tracking
export const serviceReminders = pgTable("service_reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  followupId: varchar("followup_id").references(() => jobFollowups.id), // Link to source followup
  serviceType: text("service_type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  priority: text("priority").notNull().default("Normal"),
  scheduledDate: timestamp("scheduled_date").notNull(),
  estimatedMileage: integer("estimated_mileage"),
  lastServiceDate: timestamp("last_service_date"),
  lastServiceMileage: integer("last_service_mileage"),
  intervalDays: integer("interval_days"),
  intervalMileage: integer("interval_mileage"),
  aiReason: text("ai_reason"),
  status: text("status").notNull().default("Pending"),
  // WhatsApp delivery tracking
  whatsappStatus: text("whatsapp_status").default("Not Sent"), // Not Sent, Pending, Sent, Failed
  whatsappSentAt: timestamp("whatsapp_sent_at"),
  whatsappMessage: text("whatsapp_message"),
  whatsappAttempts: integer("whatsapp_attempts").default(0),
  sentAt: timestamp("sent_at"),
  acknowledgedAt: timestamp("acknowledged_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertServiceReminderSchema = createInsertSchema(serviceReminders).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertServiceReminder = z.infer<typeof insertServiceReminderSchema>;
export type ServiceReminder = typeof serviceReminders.$inferSelect;

// Certificate Requests
export const certificateRequests = pgTable("certificate_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("Pending"), // Pending, Processing, Completed, Rejected
  notes: text("notes"),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCertificateRequestSchema = createInsertSchema(certificateRequests).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertCertificateRequest = z.infer<typeof insertCertificateRequestSchema>;
export type CertificateRequest = typeof certificateRequests.$inferSelect;

// Expected Customer Inquiries - for tracking potential customers who called/inquired
export const expectedInquiries = pgTable("expected_inquiries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  vehicleInfo: text("vehicle_info"), // Optional: make/model they mentioned
  serviceInterest: text("service_interest"), // What service they're interested in
  notes: text("notes"),
  source: text("source").default("Phone Call"), // Phone Call, Walk-in, Referral, Social Media
  status: text("status").notNull().default("Pending"), // Pending, Visited, Disabled
  // Reminder scheduling
  reminderEnabled: boolean("reminder_enabled").default(true).notNull(),
  reminderCount: integer("reminder_count").default(0).notNull(), // How many reminders sent
  maxReminders: integer("max_reminders").default(3).notNull(), // Maximum reminders to send (2-3 times)
  reminderIntervalMinutes: integer("reminder_interval_minutes").default(120).notNull(), // 2 hours = 120 minutes
  nextReminderAt: timestamp("next_reminder_at"),
  lastReminderAt: timestamp("last_reminder_at"),
  // WhatsApp tracking
  whatsappStatus: text("whatsapp_status").default("Not Sent"), // Not Sent, Sent, Failed
  // Timestamps
  visitedAt: timestamp("visited_at"), // When customer actually visited
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertExpectedInquirySchema = createInsertSchema(expectedInquiries).omit({ 
  id: true, 
  createdAt: true,
  reminderCount: true,
  lastReminderAt: true,
  visitedAt: true,
});

export type InsertExpectedInquiry = z.infer<typeof insertExpectedInquirySchema>;
export type ExpectedInquiry = typeof expectedInquiries.$inferSelect;

// Loyalty Rewards - Every 10th service is free
export const loyaltyRewards = pgTable("loyalty_rewards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
  serviceNumber: integer("service_number").notNull(), // Which service number earned this (10, 20, 30, etc.)
  rewardType: text("reward_type").notNull().default("Free General Service"), // Type of reward
  status: text("status").notNull().default("Earned"), // Earned, Notified, Redeemed, Expired
  // WhatsApp notification tracking
  whatsappStatus: text("whatsapp_status").default("Not Sent"), // Not Sent, Sent, Failed
  whatsappSentAt: timestamp("whatsapp_sent_at"),
  whatsappMessage: text("whatsapp_message"),
  // Redemption tracking
  redeemedAt: timestamp("redeemed_at"),
  redeemedJobId: varchar("redeemed_job_id").references(() => jobs.id, { onDelete: "set null" }),
  // Admin notification tracking
  adminNotified: boolean("admin_notified").default(false).notNull(),
  adminNotifiedAt: timestamp("admin_notified_at"),
  // Timestamps
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"), // Optional expiry date
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLoyaltyRewardSchema = createInsertSchema(loyaltyRewards).omit({ 
  id: true, 
  createdAt: true,
  earnedAt: true,
});

export type InsertLoyaltyReward = z.infer<typeof insertLoyaltyRewardSchema>;
export type LoyaltyReward = typeof loyaltyRewards.$inferSelect;

// Customer Service Stats - Tracks total services per customer
export const customerServiceStats = pgTable("customer_service_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }).unique(),
  totalServices: integer("total_services").notNull().default(0),
  totalRewardsEarned: integer("total_rewards_earned").notNull().default(0),
  totalRewardsRedeemed: integer("total_rewards_redeemed").notNull().default(0),
  lastServiceDate: timestamp("last_service_date"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCustomerServiceStatsSchema = createInsertSchema(customerServiceStats).omit({ 
  id: true, 
  updatedAt: true,
});

export type InsertCustomerServiceStats = z.infer<typeof insertCustomerServiceStatsSchema>;
export type CustomerServiceStats = typeof customerServiceStats.$inferSelect;

// Care Tips Subscriptions - WhatsApp notification preferences for vehicle care tips
export const careTipsSubscriptions = pgTable("care_tips_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }).unique(),
  isSubscribed: boolean("is_subscribed").default(true).notNull(),
  city: text("city").default("Karachi"), // Customer's city for weather data
  // Notification preferences
  sendWeatherTips: boolean("send_weather_tips").default(true).notNull(),
  sendAirQualityTips: boolean("send_air_quality_tips").default(true).notNull(),
  sendDrivingTips: boolean("send_driving_tips").default(true).notNull(),
  sendMorningChecklist: boolean("send_morning_checklist").default(true).notNull(),
  sendServiceReminders: boolean("send_service_reminders").default(true).notNull(),
  // Scheduling
  sendIntervalDays: integer("send_interval_days").default(2).notNull(), // Every 2-3 days
  lastTipSentAt: timestamp("last_tip_sent_at"),
  nextScheduledAt: timestamp("next_scheduled_at"),
  totalTipsSent: integer("total_tips_sent").default(0).notNull(),
  // Subscription tracking
  subscribedAt: timestamp("subscribed_at").defaultNow(),
  unsubscribedAt: timestamp("unsubscribed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCareTipsSubscriptionSchema = createInsertSchema(careTipsSubscriptions).omit({ 
  id: true, 
  createdAt: true,
  totalTipsSent: true,
  subscribedAt: true,
});

export type InsertCareTipsSubscription = z.infer<typeof insertCareTipsSubscriptionSchema>;
export type CareTipsSubscription = typeof careTipsSubscriptions.$inferSelect;

// Care Tips Sent Log - Track sent tips for analytics
export const careTipsSentLog = pgTable("care_tips_sent_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
  tipType: text("tip_type").notNull(), // weather, air_quality, driving, morning_checklist, service_based
  tipContent: text("tip_content").notNull(),
  weatherCondition: text("weather_condition"), // Hot, Cold, Rainy, Humid, etc.
  temperature: integer("temperature"),
  airQualityIndex: integer("air_quality_index"),
  whatsappStatus: text("whatsapp_status").default("Pending"), // Pending, Sent, Failed
  whatsappSentAt: timestamp("whatsapp_sent_at"),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

export const insertCareTipsSentLogSchema = createInsertSchema(careTipsSentLog).omit({ 
  id: true, 
  sentAt: true,
});

export type InsertCareTipsSentLog = z.infer<typeof insertCareTipsSentLogSchema>;
export type CareTipsSentLog = typeof careTipsSentLog.$inferSelect;

// Customer QR Profiles - Unique QR codes for customer identification
export const customerQrProfiles = pgTable("customer_qr_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }).unique(),
  publicId: text("public_id").notNull().unique(), // Human-readable unique identifier (e.g., NTA-2024-0001)
  qrToken: text("qr_token").notNull().unique(), // Secure random token for QR URL
  isActive: boolean("is_active").default(true).notNull(),
  publicAccessEnabled: boolean("public_access_enabled").default(true).notNull(), // Allow public to view limited info
  lastScannedAt: timestamp("last_scanned_at"),
  totalScans: integer("total_scans").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCustomerQrProfileSchema = createInsertSchema(customerQrProfiles).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true,
  totalScans: true,
});

export type InsertCustomerQrProfile = z.infer<typeof insertCustomerQrProfileSchema>;
export type CustomerQrProfile = typeof customerQrProfiles.$inferSelect;

// Vehicle Public Access Requests - Certificate validation requests from public scanners
export const vehicleAccessRequests = pgTable("vehicle_access_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  qrProfileId: varchar("qr_profile_id").references(() => customerQrProfiles.id, { onDelete: "set null" }),
  requestType: text("request_type").notNull().default("certificate"), // certificate, inspection_report
  requesterName: text("requester_name"),
  requesterPhone: text("requester_phone"),
  requesterEmail: text("requester_email"),
  purpose: text("purpose"), // buying, insurance, verification
  status: text("status").notNull().default("Pending"), // Pending, Approved, Rejected, Completed
  adminNotes: text("admin_notes"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
  processedBy: varchar("processed_by").references(() => users.id),
});

export const insertVehicleAccessRequestSchema = createInsertSchema(vehicleAccessRequests).omit({ 
  id: true, 
  createdAt: true,
  processedAt: true,
});

export type InsertVehicleAccessRequest = z.infer<typeof insertVehicleAccessRequestSchema>;
export type VehicleAccessRequest = typeof vehicleAccessRequests.$inferSelect;

// FAQ Categories for Chatbot
export const faqCategories = pgTable("faq_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nameUrdu: text("name_urdu"),
  icon: text("icon").default("HelpCircle"),
  order: integer("order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFaqCategorySchema = createInsertSchema(faqCategories).omit({ 
  id: true, 
  createdAt: true,
});

export type InsertFaqCategory = z.infer<typeof insertFaqCategorySchema>;
export type FaqCategory = typeof faqCategories.$inferSelect;

// FAQ Items for Chatbot
export const faqItems = pgTable("faq_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").references(() => faqCategories.id, { onDelete: "set null" }),
  question: text("question").notNull(),
  questionUrdu: text("question_urdu"),
  answer: text("answer").notNull(),
  answerUrdu: text("answer_urdu"),
  keywords: text("keywords").array(), // Keywords for matching
  order: integer("order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  helpfulCount: integer("helpful_count").default(0).notNull(),
  notHelpfulCount: integer("not_helpful_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertFaqItemSchema = createInsertSchema(faqItems).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true,
  helpfulCount: true,
  notHelpfulCount: true,
});

export type InsertFaqItem = z.infer<typeof insertFaqItemSchema>;
export type FaqItem = typeof faqItems.$inferSelect;

// Chat Sessions for tracking conversations
export const chatSessions = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").references(() => customers.id, { onDelete: "set null" }),
  sessionToken: text("session_token").notNull().unique(),
  isActive: boolean("is_active").default(true).notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  endedAt: timestamp("ended_at"),
  messageCount: integer("message_count").default(0).notNull(),
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({ 
  id: true, 
  startedAt: true,
  messageCount: true,
});

export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;

// Chat Messages
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => chatSessions.id, { onDelete: "cascade" }),
  sender: text("sender").notNull(), // "user" or "bot"
  message: text("message").notNull(),
  faqItemId: varchar("faq_item_id").references(() => faqItems.id, { onDelete: "set null" }), // If response was from FAQ
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ 
  id: true, 
  createdAt: true,
});

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
