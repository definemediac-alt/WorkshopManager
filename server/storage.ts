import { 
  type User, 
  type InsertUser,
  type Customer,
  type InsertCustomer,
  type Vehicle,
  type InsertVehicle,
  type Job,
  type InsertJob,
  type JobTimeline,
  type InsertJobTimeline,
  type Inspection,
  type InsertInspection,
  type Invoice,
  type InsertInvoice,
  type Technician,
  type InsertTechnician,
  type Inventory,
  type InsertInventory,
  type InventoryUsage,
  type InsertInventoryUsage,
  type VehicleSticker,
  type InsertVehicleSticker,
  type ServiceReminder,
  type InsertServiceReminder,
  type JobFollowup,
  type InsertJobFollowup,
  type CertificateRequest,
  type InsertCertificateRequest,
  type ExpectedInquiry,
  type InsertExpectedInquiry,
  type LoyaltyReward,
  type InsertLoyaltyReward,
  type CustomerServiceStats,
  type InsertCustomerServiceStats,
  type CareTipsSubscription,
  type InsertCareTipsSubscription,
  type CareTipsSentLog,
  type InsertCareTipsSentLog,
  type CustomerQrProfile,
  type InsertCustomerQrProfile,
  type VehicleAccessRequest,
  type InsertVehicleAccessRequest,
  type FaqCategory,
  type InsertFaqCategory,
  type FaqItem,
  type InsertFaqItem,
  type ChatSession,
  type InsertChatSession,
  type ChatMessage,
  type InsertChatMessage,
  users,
  customers,
  vehicles,
  jobs,
  jobTimeline,
  inspections,
  invoices,
  technicians,
  inventory,
  inventoryUsage,
  vehicleStickers,
  serviceReminders,
  jobFollowups,
  certificateRequests,
  expectedInquiries,
  loyaltyRewards,
  customerServiceStats,
  careTipsSubscriptions,
  careTipsSentLog,
  customerQrProfiles,
  vehicleAccessRequests,
  faqCategories,
  faqItems,
  chatSessions,
  chatMessages
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, lt, gte, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getTechnician(id: string): Promise<Technician | undefined>;
  getAllTechnicians(): Promise<Technician[]>;
  createTechnician(tech: InsertTechnician): Promise<Technician>;
  updateTechnician(id: string, data: Partial<InsertTechnician>): Promise<Technician | undefined>;
  
  getCustomer(id: string): Promise<Customer | undefined>;
  getCustomerByUsername(username: string): Promise<Customer | undefined>;
  getCustomerByPhone(phone: string): Promise<Customer | undefined>;
  getAllCustomers(): Promise<Customer[]>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, data: Partial<InsertCustomer>): Promise<Customer | undefined>;
  
  getVehicle(id: string): Promise<Vehicle | undefined>;
  getVehicleByPlate(plate: string): Promise<Vehicle | undefined>;
  getVehiclesByCustomer(customerId: string): Promise<Vehicle[]>;
  getAllVehicles(): Promise<Vehicle[]>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  
  getJob(id: string): Promise<Job | undefined>;
  getJobsByCustomer(customerId: string): Promise<Job[]>;
  getJobsByVehicle(vehicleId: string): Promise<Job[]>;
  getAllActiveJobs(): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, data: Partial<InsertJob>): Promise<Job | undefined>;
  checkOutJob(id: string): Promise<Job | undefined>;
  
  getJobTimelineByJob(jobId: string): Promise<JobTimeline[]>;
  createJobTimeline(event: InsertJobTimeline): Promise<JobTimeline>;
  
  getInspection(id: string): Promise<Inspection | undefined>;
  getInspectionsByJob(jobId: string): Promise<Inspection[]>;
  getInspectionsByVehicle(vehicleId: string): Promise<Inspection[]>;
  createInspection(inspection: InsertInspection): Promise<Inspection>;
  
  getInvoice(id: string): Promise<Invoice | undefined>;
  getInvoicesByCustomer(customerId: string): Promise<Invoice[]>;
  getAllInvoices(): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, data: Partial<InsertInvoice>): Promise<Invoice | undefined>;
  getNextInvoiceNumber(): Promise<string>;
  
  getInventoryItem(id: string): Promise<Inventory | undefined>;
  getAllInventory(): Promise<Inventory[]>;
  getLowStockItems(): Promise<Inventory[]>;
  getCriticalStockItems(): Promise<Inventory[]>;
  createInventoryItem(item: InsertInventory): Promise<Inventory>;
  updateInventoryItem(id: string, data: Partial<InsertInventory>): Promise<Inventory | undefined>;
  
  createInventoryUsage(usage: InsertInventoryUsage): Promise<InventoryUsage>;
  getInventoryUsageByJob(jobId: string): Promise<InventoryUsage[]>;
  
  getVehicleSticker(id: string): Promise<VehicleSticker | undefined>;
  getVehicleStickerByQR(qrCode: string): Promise<VehicleSticker | undefined>;
  getVehicleStickerByVehicle(vehicleId: string): Promise<VehicleSticker | undefined>;
  createVehicleSticker(sticker: InsertVehicleSticker): Promise<VehicleSticker>;
  updateVehicleSticker(id: string, data: Partial<InsertVehicleSticker>): Promise<VehicleSticker | undefined>;
  
  getDashboardStats(): Promise<{
    activeJobs: number;
    completedToday: number;
    pendingCheckins: number;
    lowStockItems: number;
    totalRevenue: number;
    monthlyRevenue: number;
  }>;

  getServiceReminder(id: string): Promise<ServiceReminder | undefined>;
  getServiceRemindersByVehicle(vehicleId: string): Promise<ServiceReminder[]>;
  getServiceRemindersByCustomer(customerId: string): Promise<ServiceReminder[]>;
  getAllServiceReminders(): Promise<ServiceReminder[]>;
  getPendingReminders(): Promise<ServiceReminder[]>;
  getRemindersNeedingWhatsApp(): Promise<ServiceReminder[]>;
  createServiceReminder(reminder: InsertServiceReminder): Promise<ServiceReminder>;
  updateServiceReminder(id: string, data: Partial<InsertServiceReminder>): Promise<ServiceReminder | undefined>;
  deleteServiceReminder(id: string): Promise<void>;
  
  // Job Followups - for remaining work and followup items
  getJobFollowup(id: string): Promise<JobFollowup | undefined>;
  getJobFollowupsByJob(jobId: string): Promise<JobFollowup[]>;
  getJobFollowupsByVehicle(vehicleId: string): Promise<JobFollowup[]>;
  getJobFollowupsByCustomer(customerId: string): Promise<JobFollowup[]>;
  getOpenFollowups(): Promise<JobFollowup[]>;
  getFollowupsDueForReminder(): Promise<JobFollowup[]>;
  createJobFollowup(followup: InsertJobFollowup): Promise<JobFollowup>;
  updateJobFollowup(id: string, data: Partial<InsertJobFollowup>): Promise<JobFollowup | undefined>;
  deleteJobFollowup(id: string): Promise<void>;
  generateRemindersFromFollowups(): Promise<ServiceReminder[]>;
  
  // Certificate Requests
  getCertificateRequest(id: string): Promise<CertificateRequest | undefined>;
  getCertificateRequestsByCustomer(customerId: string): Promise<CertificateRequest[]>;
  getAllCertificateRequests(): Promise<CertificateRequest[]>;
  createCertificateRequest(request: InsertCertificateRequest): Promise<CertificateRequest>;
  updateCertificateRequest(id: string, data: Partial<InsertCertificateRequest>): Promise<CertificateRequest | undefined>;
  
  // Expected Customer Inquiries
  getExpectedInquiry(id: string): Promise<ExpectedInquiry | undefined>;
  getAllExpectedInquiries(): Promise<ExpectedInquiry[]>;
  getPendingInquiries(): Promise<ExpectedInquiry[]>;
  getInquiriesNeedingReminder(): Promise<ExpectedInquiry[]>;
  createExpectedInquiry(inquiry: InsertExpectedInquiry): Promise<ExpectedInquiry>;
  updateExpectedInquiry(id: string, data: Partial<InsertExpectedInquiry>): Promise<ExpectedInquiry | undefined>;
  markInquiryVisited(id: string): Promise<ExpectedInquiry | undefined>;
  disableInquiryReminders(id: string): Promise<ExpectedInquiry | undefined>;
  incrementInquiryReminder(id: string): Promise<ExpectedInquiry | undefined>;
  deleteExpectedInquiry(id: string): Promise<void>;
  
  // Loyalty Rewards
  getLoyaltyReward(id: string): Promise<LoyaltyReward | undefined>;
  getLoyaltyRewardsByCustomer(customerId: string): Promise<LoyaltyReward[]>;
  getAllLoyaltyRewards(): Promise<LoyaltyReward[]>;
  getPendingLoyaltyRewards(): Promise<LoyaltyReward[]>;
  getUnredeemedRewardsByCustomer(customerId: string): Promise<LoyaltyReward[]>;
  createLoyaltyReward(reward: InsertLoyaltyReward): Promise<LoyaltyReward>;
  updateLoyaltyReward(id: string, data: Partial<InsertLoyaltyReward>): Promise<LoyaltyReward | undefined>;
  redeemLoyaltyReward(id: string, jobId: string): Promise<LoyaltyReward | undefined>;
  
  // Customer Service Stats
  getCustomerServiceStats(customerId: string): Promise<CustomerServiceStats | undefined>;
  incrementCustomerServices(customerId: string, vehicleId?: string): Promise<{ stats: CustomerServiceStats; newReward: LoyaltyReward | null }>;
  getAllCustomerServiceStats(): Promise<CustomerServiceStats[]>;
  
  // Care Tips Subscriptions
  getCareTipsSubscription(customerId: string): Promise<CareTipsSubscription | undefined>;
  getAllCareTipsSubscriptions(): Promise<CareTipsSubscription[]>;
  getActiveCareTipsSubscriptions(): Promise<CareTipsSubscription[]>;
  getSubscriptionsDueForTips(): Promise<CareTipsSubscription[]>;
  createCareTipsSubscription(subscription: InsertCareTipsSubscription): Promise<CareTipsSubscription>;
  updateCareTipsSubscription(customerId: string, data: Partial<InsertCareTipsSubscription>): Promise<CareTipsSubscription | undefined>;
  subscribeCustomer(customerId: string, city?: string): Promise<CareTipsSubscription>;
  unsubscribeCustomer(customerId: string): Promise<CareTipsSubscription | undefined>;
  
  // Care Tips Sent Log
  logCareTipSent(log: InsertCareTipsSentLog): Promise<CareTipsSentLog>;
  getCareTipsLogByCustomer(customerId: string): Promise<CareTipsSentLog[]>;
  getTotalTipsSentToday(): Promise<number>;
  
  // Customer QR Profiles
  getCustomerQrProfile(customerId: string): Promise<CustomerQrProfile | undefined>;
  getCustomerQrProfileByToken(qrToken: string): Promise<CustomerQrProfile | undefined>;
  getCustomerQrProfileByPublicId(publicId: string): Promise<CustomerQrProfile | undefined>;
  createCustomerQrProfile(profile: InsertCustomerQrProfile): Promise<CustomerQrProfile>;
  updateCustomerQrProfile(customerId: string, data: Partial<InsertCustomerQrProfile>): Promise<CustomerQrProfile | undefined>;
  regenerateQrToken(customerId: string): Promise<CustomerQrProfile | undefined>;
  incrementQrScans(customerId: string): Promise<CustomerQrProfile | undefined>;
  getNextPublicId(): Promise<string>;
  
  // Vehicle Access Requests (from public QR scans)
  getVehicleAccessRequest(id: string): Promise<VehicleAccessRequest | undefined>;
  getVehicleAccessRequestsByVehicle(vehicleId: string): Promise<VehicleAccessRequest[]>;
  getVehicleAccessRequestsByCustomer(customerId: string): Promise<VehicleAccessRequest[]>;
  getAllVehicleAccessRequests(): Promise<VehicleAccessRequest[]>;
  getPendingVehicleAccessRequests(): Promise<VehicleAccessRequest[]>;
  createVehicleAccessRequest(request: InsertVehicleAccessRequest): Promise<VehicleAccessRequest>;
  updateVehicleAccessRequest(id: string, data: Partial<InsertVehicleAccessRequest>): Promise<VehicleAccessRequest | undefined>;
  
  // Public data access (limited info for QR scans)
  getPublicVehicleData(qrToken: string, vehicleId?: string): Promise<{
    customer: { name: string; publicId: string };
    vehicles: Array<{
      id: string;
      make: string;
      model: string;
      year: number;
      plate: string;
      color: string;
      lastService?: { date: string; description: string; status: string };
      pendingWork?: Array<{ description: string; priority: string }>;
      currentStatus?: string;
      latestInspection?: { date: string; overallScore: number; type: string };
    }>;
  } | null>;

  // FAQ Categories
  getFaqCategory(id: string): Promise<FaqCategory | undefined>;
  getAllFaqCategories(): Promise<FaqCategory[]>;
  getActiveFaqCategories(): Promise<FaqCategory[]>;
  createFaqCategory(category: InsertFaqCategory): Promise<FaqCategory>;
  updateFaqCategory(id: string, data: Partial<InsertFaqCategory>): Promise<FaqCategory | undefined>;
  deleteFaqCategory(id: string): Promise<void>;

  // FAQ Items
  getFaqItem(id: string): Promise<FaqItem | undefined>;
  getAllFaqItems(): Promise<FaqItem[]>;
  getActiveFaqItems(): Promise<FaqItem[]>;
  getFaqItemsByCategory(categoryId: string): Promise<FaqItem[]>;
  searchFaqItems(query: string): Promise<FaqItem[]>;
  createFaqItem(item: InsertFaqItem): Promise<FaqItem>;
  updateFaqItem(id: string, data: Partial<InsertFaqItem>): Promise<FaqItem | undefined>;
  deleteFaqItem(id: string): Promise<void>;
  incrementFaqHelpful(id: string, helpful: boolean): Promise<FaqItem | undefined>;

  // Chat Sessions
  getChatSession(id: string): Promise<ChatSession | undefined>;
  getChatSessionByToken(token: string): Promise<ChatSession | undefined>;
  getChatSessionsByCustomer(customerId: string): Promise<ChatSession[]>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  endChatSession(id: string): Promise<ChatSession | undefined>;
  incrementSessionMessageCount(id: string): Promise<ChatSession | undefined>;

  // Chat Messages
  getChatMessagesBySession(sessionId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getTechnician(id: string): Promise<Technician | undefined> {
    const [tech] = await db.select().from(technicians).where(eq(technicians.id, id));
    return tech;
  }

  async getAllTechnicians(): Promise<Technician[]> {
    return await db.select().from(technicians).orderBy(desc(technicians.createdAt));
  }

  async createTechnician(insertTech: InsertTechnician): Promise<Technician> {
    const [tech] = await db.insert(technicians).values(insertTech).returning();
    return tech;
  }

  async updateTechnician(id: string, data: Partial<InsertTechnician>): Promise<Technician | undefined> {
    const [tech] = await db.update(technicians).set(data).where(eq(technicians.id, id)).returning();
    return tech;
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async getCustomerByUsername(username: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.username, username));
    return customer;
  }

  async getCustomerByPhone(phone: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.phone, phone));
    return customer;
  }

  async getAllCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(desc(customers.createdAt));
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const [customer] = await db.insert(customers).values(insertCustomer).returning();
    
    // Auto-generate QR profile for new customer
    try {
      const publicId = await this.getNextPublicId();
      const qrToken = crypto.randomUUID().replace(/-/g, '');
      await db.insert(customerQrProfiles).values({
        customerId: customer.id,
        publicId,
        qrToken,
        isActive: true,
        publicAccessEnabled: true
      });
    } catch (err) {
      console.error('Failed to create QR profile for customer:', err);
    }
    
    return customer;
  }

  async updateCustomer(id: string, data: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const [customer] = await db.update(customers).set(data).where(eq(customers.id, id)).returning();
    return customer;
  }

  async getVehicle(id: string): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, id));
    return vehicle;
  }

  async getVehicleByPlate(plate: string): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.plate, plate));
    return vehicle;
  }

  async getVehiclesByCustomer(customerId: string): Promise<Vehicle[]> {
    return await db.select().from(vehicles).where(eq(vehicles.customerId, customerId));
  }

  async getAllVehicles(): Promise<Vehicle[]> {
    return await db.select().from(vehicles).orderBy(desc(vehicles.createdAt));
  }

  async createVehicle(insertVehicle: InsertVehicle): Promise<Vehicle> {
    const [vehicle] = await db.insert(vehicles).values(insertVehicle).returning();
    return vehicle;
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job;
  }

  async getJobsByCustomer(customerId: string): Promise<Job[]> {
    return await db.select().from(jobs).where(eq(jobs.customerId, customerId)).orderBy(desc(jobs.createdAt));
  }

  async getJobsByVehicle(vehicleId: string): Promise<Job[]> {
    return await db.select().from(jobs).where(eq(jobs.vehicleId, vehicleId)).orderBy(desc(jobs.createdAt));
  }

  async getAllActiveJobs(): Promise<Job[]> {
    return await db.select().from(jobs).orderBy(desc(jobs.createdAt));
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const [job] = await db.insert(jobs).values(insertJob).returning();
    return job;
  }

  async updateJob(id: string, data: Partial<InsertJob>): Promise<Job | undefined> {
    const [job] = await db.update(jobs).set(data).where(eq(jobs.id, id)).returning();
    return job;
  }

  async checkOutJob(id: string): Promise<Job | undefined> {
    const [job] = await db.update(jobs).set({
      checkOutDate: new Date(),
      status: 'Checked Out'
    }).where(eq(jobs.id, id)).returning();
    return job;
  }

  async getJobTimelineByJob(jobId: string): Promise<JobTimeline[]> {
    return await db.select().from(jobTimeline).where(eq(jobTimeline.jobId, jobId)).orderBy(desc(jobTimeline.createdAt));
  }

  async createJobTimeline(event: InsertJobTimeline): Promise<JobTimeline> {
    const [timeline] = await db.insert(jobTimeline).values(event).returning();
    return timeline;
  }

  async getInspection(id: string): Promise<Inspection | undefined> {
    const [inspection] = await db.select().from(inspections).where(eq(inspections.id, id));
    return inspection;
  }

  async getInspectionsByJob(jobId: string): Promise<Inspection[]> {
    return await db.select().from(inspections).where(eq(inspections.jobId, jobId)).orderBy(desc(inspections.createdAt));
  }

  async getInspectionsByVehicle(vehicleId: string): Promise<Inspection[]> {
    return await db.select().from(inspections).where(eq(inspections.vehicleId, vehicleId)).orderBy(desc(inspections.createdAt));
  }

  async createInspection(insertInspection: InsertInspection): Promise<Inspection> {
    const [inspection] = await db.insert(inspections).values(insertInspection).returning();
    return inspection;
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice;
  }

  async getInvoicesByCustomer(customerId: string): Promise<Invoice[]> {
    return await db.select().from(invoices).where(eq(invoices.customerId, customerId)).orderBy(desc(invoices.createdAt));
  }

  async getAllInvoices(): Promise<Invoice[]> {
    return await db.select().from(invoices).orderBy(desc(invoices.createdAt));
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db.insert(invoices).values(insertInvoice).returning();
    return invoice;
  }

  async updateInvoice(id: string, data: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const [invoice] = await db.update(invoices).set(data).where(eq(invoices.id, id)).returning();
    return invoice;
  }

  async getNextInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const result = await db.select({ count: sql<number>`count(*)` }).from(invoices);
    const count = (result[0]?.count || 0) + 1;
    return `INV-${year}-${String(count).padStart(4, '0')}`;
  }

  async getInventoryItem(id: string): Promise<Inventory | undefined> {
    const [item] = await db.select().from(inventory).where(eq(inventory.id, id));
    return item;
  }

  async getAllInventory(): Promise<Inventory[]> {
    return await db.select().from(inventory).orderBy(inventory.name);
  }

  async getLowStockItems(): Promise<Inventory[]> {
    return await db.select().from(inventory).where(
      sql`${inventory.quantity} <= ${inventory.minQuantity}`
    );
  }

  async getCriticalStockItems(): Promise<Inventory[]> {
    return await db.select().from(inventory).where(
      sql`${inventory.quantity} <= 2`
    );
  }

  async createInventoryItem(item: InsertInventory): Promise<Inventory> {
    const [created] = await db.insert(inventory).values(item).returning();
    return created;
  }

  async updateInventoryItem(id: string, data: Partial<InsertInventory>): Promise<Inventory | undefined> {
    const [item] = await db.update(inventory).set(data).where(eq(inventory.id, id)).returning();
    return item;
  }

  async createInventoryUsage(usage: InsertInventoryUsage): Promise<InventoryUsage> {
    const [created] = await db.insert(inventoryUsage).values(usage).returning();
    if (usage.usageType === 'used') {
      await db.update(inventory)
        .set({ quantity: sql`${inventory.quantity} - ${usage.quantity}` })
        .where(eq(inventory.id, usage.inventoryId));
    } else if (usage.usageType === 'restocked') {
      await db.update(inventory)
        .set({ 
          quantity: sql`${inventory.quantity} + ${usage.quantity}`,
          lastRestocked: new Date()
        })
        .where(eq(inventory.id, usage.inventoryId));
    }
    return created;
  }

  async getInventoryUsageByJob(jobId: string): Promise<InventoryUsage[]> {
    return await db.select().from(inventoryUsage).where(eq(inventoryUsage.jobId, jobId));
  }

  async getVehicleSticker(id: string): Promise<VehicleSticker | undefined> {
    const [sticker] = await db.select().from(vehicleStickers).where(eq(vehicleStickers.id, id));
    return sticker;
  }

  async getVehicleStickerByQR(qrCode: string): Promise<VehicleSticker | undefined> {
    const [sticker] = await db.select().from(vehicleStickers).where(eq(vehicleStickers.qrCode, qrCode));
    return sticker;
  }

  async getVehicleStickerByVehicle(vehicleId: string): Promise<VehicleSticker | undefined> {
    const [sticker] = await db.select().from(vehicleStickers).where(eq(vehicleStickers.vehicleId, vehicleId));
    return sticker;
  }

  async createVehicleSticker(sticker: InsertVehicleSticker): Promise<VehicleSticker> {
    const [created] = await db.insert(vehicleStickers).values(sticker).returning();
    return created;
  }

  async updateVehicleSticker(id: string, data: Partial<InsertVehicleSticker>): Promise<VehicleSticker | undefined> {
    const [sticker] = await db.update(vehicleStickers).set(data).where(eq(vehicleStickers.id, id)).returning();
    return sticker;
  }

  async getDashboardStats(): Promise<{
    activeJobs: number;
    completedToday: number;
    pendingCheckins: number;
    lowStockItems: number;
    totalRevenue: number;
    monthlyRevenue: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [activeResult] = await db.select({ count: sql<number>`count(*)` })
      .from(jobs)
      .where(sql`${jobs.status} != 'Job Done'`);

    const [completedResult] = await db.select({ count: sql<number>`count(*)` })
      .from(jobs)
      .where(and(
        eq(jobs.status, 'Job Done'),
        sql`${jobs.completionDate} >= ${today}`
      ));

    const [pendingResult] = await db.select({ count: sql<number>`count(*)` })
      .from(jobs)
      .where(eq(jobs.status, 'Checked In'));

    const lowStock = await this.getLowStockItems();

    const [totalRevenueResult] = await db.select({ sum: sql<number>`COALESCE(SUM(${invoices.amount}), 0)` })
      .from(invoices)
      .where(eq(invoices.status, 'Paid'));

    const [monthlyRevenueResult] = await db.select({ sum: sql<number>`COALESCE(SUM(${invoices.amount}), 0)` })
      .from(invoices)
      .where(and(
        eq(invoices.status, 'Paid'),
        sql`${invoices.paidAt} >= ${monthStart}`
      ));

    return {
      activeJobs: Number(activeResult?.count || 0),
      completedToday: Number(completedResult?.count || 0),
      pendingCheckins: Number(pendingResult?.count || 0),
      lowStockItems: lowStock.length,
      totalRevenue: Number(totalRevenueResult?.sum || 0),
      monthlyRevenue: Number(monthlyRevenueResult?.sum || 0),
    };
  }

  async getServiceReminder(id: string): Promise<ServiceReminder | undefined> {
    const [reminder] = await db.select().from(serviceReminders).where(eq(serviceReminders.id, id));
    return reminder;
  }

  async getServiceRemindersByVehicle(vehicleId: string): Promise<ServiceReminder[]> {
    return await db.select().from(serviceReminders)
      .where(eq(serviceReminders.vehicleId, vehicleId))
      .orderBy(desc(serviceReminders.scheduledDate));
  }

  async getServiceRemindersByCustomer(customerId: string): Promise<ServiceReminder[]> {
    return await db.select().from(serviceReminders)
      .where(eq(serviceReminders.customerId, customerId))
      .orderBy(desc(serviceReminders.scheduledDate));
  }

  async getAllServiceReminders(): Promise<ServiceReminder[]> {
    return await db.select().from(serviceReminders)
      .orderBy(desc(serviceReminders.scheduledDate));
  }

  async getPendingReminders(): Promise<ServiceReminder[]> {
    return await db.select().from(serviceReminders)
      .where(eq(serviceReminders.status, 'Pending'))
      .orderBy(serviceReminders.scheduledDate);
  }

  async createServiceReminder(reminder: InsertServiceReminder): Promise<ServiceReminder> {
    const [created] = await db.insert(serviceReminders).values(reminder).returning();
    return created;
  }

  async updateServiceReminder(id: string, data: Partial<InsertServiceReminder>): Promise<ServiceReminder | undefined> {
    const [reminder] = await db.update(serviceReminders).set(data).where(eq(serviceReminders.id, id)).returning();
    return reminder;
  }

  async deleteServiceReminder(id: string): Promise<void> {
    await db.delete(serviceReminders).where(eq(serviceReminders.id, id));
  }

  async getRemindersNeedingWhatsApp(): Promise<ServiceReminder[]> {
    const today = new Date();
    return await db.select().from(serviceReminders)
      .where(and(
        eq(serviceReminders.status, 'Pending'),
        eq(serviceReminders.whatsappStatus, 'Not Sent'),
        sql`${serviceReminders.scheduledDate} <= ${today}`
      ))
      .orderBy(serviceReminders.scheduledDate);
  }

  // Job Followups implementation
  async getJobFollowup(id: string): Promise<JobFollowup | undefined> {
    const [followup] = await db.select().from(jobFollowups).where(eq(jobFollowups.id, id));
    return followup;
  }

  async getJobFollowupsByJob(jobId: string): Promise<JobFollowup[]> {
    return await db.select().from(jobFollowups)
      .where(eq(jobFollowups.jobId, jobId))
      .orderBy(desc(jobFollowups.createdAt));
  }

  async getJobFollowupsByVehicle(vehicleId: string): Promise<JobFollowup[]> {
    return await db.select().from(jobFollowups)
      .where(eq(jobFollowups.vehicleId, vehicleId))
      .orderBy(desc(jobFollowups.createdAt));
  }

  async getJobFollowupsByCustomer(customerId: string): Promise<JobFollowup[]> {
    return await db.select().from(jobFollowups)
      .where(eq(jobFollowups.customerId, customerId))
      .orderBy(desc(jobFollowups.createdAt));
  }

  async getOpenFollowups(): Promise<JobFollowup[]> {
    return await db.select().from(jobFollowups)
      .where(eq(jobFollowups.status, 'Open'))
      .orderBy(jobFollowups.baseDate);
  }

  async getFollowupsDueForReminder(): Promise<JobFollowup[]> {
    const today = new Date();
    return await db.select().from(jobFollowups)
      .where(and(
        eq(jobFollowups.status, 'Open'),
        eq(jobFollowups.reminderSent, false),
        sql`${jobFollowups.baseDate} + (${jobFollowups.resolutionDays} - ${jobFollowups.followupDays}) * INTERVAL '1 day' <= ${today}`
      ))
      .orderBy(jobFollowups.baseDate);
  }

  async createJobFollowup(followup: InsertJobFollowup): Promise<JobFollowup> {
    const [created] = await db.insert(jobFollowups).values(followup).returning();
    return created;
  }

  async updateJobFollowup(id: string, data: Partial<InsertJobFollowup>): Promise<JobFollowup | undefined> {
    const [followup] = await db.update(jobFollowups).set(data).where(eq(jobFollowups.id, id)).returning();
    return followup;
  }

  async deleteJobFollowup(id: string): Promise<void> {
    await db.delete(jobFollowups).where(eq(jobFollowups.id, id));
  }

  async generateRemindersFromFollowups(): Promise<ServiceReminder[]> {
    const dueFollowups = await this.getFollowupsDueForReminder();
    const createdReminders: ServiceReminder[] = [];

    for (const followup of dueFollowups) {
      // Get vehicle info for the reminder
      const vehicle = await this.getVehicle(followup.vehicleId);
      if (!vehicle) continue;

      // Calculate scheduled date based on resolution window
      const scheduledDate = new Date(followup.baseDate);
      scheduledDate.setDate(scheduledDate.getDate() + followup.resolutionDays);

      // Map urgency to priority
      const priorityMap: Record<string, string> = {
        'Low': 'Low',
        'Normal': 'Normal',
        'High': 'High',
        'Critical': 'Urgent'
      };

      const reminder = await this.createServiceReminder({
        vehicleId: followup.vehicleId,
        customerId: followup.customerId,
        followupId: followup.id,
        serviceType: followup.category,
        title: `Followup: ${followup.description.substring(0, 50)}`,
        description: `${followup.description}${followup.recommendedAction ? '\n\nRecommended Action: ' + followup.recommendedAction : ''}`,
        priority: priorityMap[followup.urgency] || 'Normal',
        scheduledDate,
        aiReason: `Auto-generated from ${followup.category.toLowerCase()} item created on ${new Date(followup.baseDate).toLocaleDateString()}. Resolution window: ${followup.resolutionDays} days.`,
        status: 'Pending',
        whatsappStatus: 'Not Sent'
      });

      // Mark followup as reminded
      await this.updateJobFollowup(followup.id, { 
        reminderSent: true,
        status: 'Reminded'
      });

      createdReminders.push(reminder);
    }

    return createdReminders;
  }

  // Certificate Request implementations
  async getCertificateRequest(id: string): Promise<CertificateRequest | undefined> {
    const [request] = await db.select().from(certificateRequests).where(eq(certificateRequests.id, id));
    return request;
  }

  async getCertificateRequestsByCustomer(customerId: string): Promise<CertificateRequest[]> {
    return await db.select().from(certificateRequests).where(eq(certificateRequests.customerId, customerId)).orderBy(desc(certificateRequests.createdAt));
  }

  async getAllCertificateRequests(): Promise<CertificateRequest[]> {
    return await db.select().from(certificateRequests).orderBy(desc(certificateRequests.createdAt));
  }

  async createCertificateRequest(request: InsertCertificateRequest): Promise<CertificateRequest> {
    const [certRequest] = await db.insert(certificateRequests).values(request).returning();
    return certRequest;
  }

  async updateCertificateRequest(id: string, data: Partial<InsertCertificateRequest>): Promise<CertificateRequest | undefined> {
    const [certRequest] = await db.update(certificateRequests).set(data).where(eq(certificateRequests.id, id)).returning();
    return certRequest;
  }

  // Expected Customer Inquiries implementation
  async getExpectedInquiry(id: string): Promise<ExpectedInquiry | undefined> {
    const [inquiry] = await db.select().from(expectedInquiries).where(eq(expectedInquiries.id, id));
    return inquiry;
  }

  async getAllExpectedInquiries(): Promise<ExpectedInquiry[]> {
    return await db.select().from(expectedInquiries).orderBy(desc(expectedInquiries.createdAt));
  }

  async getPendingInquiries(): Promise<ExpectedInquiry[]> {
    return await db.select().from(expectedInquiries)
      .where(eq(expectedInquiries.status, 'Pending'))
      .orderBy(desc(expectedInquiries.createdAt));
  }

  async getInquiriesNeedingReminder(): Promise<ExpectedInquiry[]> {
    const now = new Date();
    return await db.select().from(expectedInquiries)
      .where(and(
        eq(expectedInquiries.status, 'Pending'),
        eq(expectedInquiries.reminderEnabled, true),
        sql`${expectedInquiries.reminderCount} < ${expectedInquiries.maxReminders}`,
        sql`(${expectedInquiries.nextReminderAt} IS NULL OR ${expectedInquiries.nextReminderAt} <= ${now})`
      ))
      .orderBy(expectedInquiries.createdAt);
  }

  async createExpectedInquiry(inquiry: InsertExpectedInquiry): Promise<ExpectedInquiry> {
    // Set the first reminder to happen after the interval
    const nextReminderAt = new Date();
    nextReminderAt.setMinutes(nextReminderAt.getMinutes() + (inquiry.reminderIntervalMinutes || 120));
    
    const [created] = await db.insert(expectedInquiries).values({
      ...inquiry,
      nextReminderAt
    }).returning();
    return created;
  }

  async updateExpectedInquiry(id: string, data: Partial<InsertExpectedInquiry>): Promise<ExpectedInquiry | undefined> {
    const [inquiry] = await db.update(expectedInquiries).set(data).where(eq(expectedInquiries.id, id)).returning();
    return inquiry;
  }

  async markInquiryVisited(id: string): Promise<ExpectedInquiry | undefined> {
    const [inquiry] = await db.update(expectedInquiries).set({
      status: 'Visited',
      reminderEnabled: false,
      visitedAt: new Date()
    }).where(eq(expectedInquiries.id, id)).returning();
    return inquiry;
  }

  async disableInquiryReminders(id: string): Promise<ExpectedInquiry | undefined> {
    const [inquiry] = await db.update(expectedInquiries).set({
      status: 'Disabled',
      reminderEnabled: false
    }).where(eq(expectedInquiries.id, id)).returning();
    return inquiry;
  }

  async incrementInquiryReminder(id: string): Promise<ExpectedInquiry | undefined> {
    // Get current inquiry to calculate next reminder time
    const current = await this.getExpectedInquiry(id);
    if (!current) return undefined;

    const newReminderCount = current.reminderCount + 1;
    const nextReminderAt = new Date();
    nextReminderAt.setMinutes(nextReminderAt.getMinutes() + current.reminderIntervalMinutes);

    const [inquiry] = await db.update(expectedInquiries).set({
      reminderCount: newReminderCount,
      lastReminderAt: new Date(),
      nextReminderAt: newReminderCount >= current.maxReminders ? null : nextReminderAt,
      whatsappStatus: 'Sent',
      // If max reminders reached, disable further reminders
      reminderEnabled: newReminderCount < current.maxReminders
    }).where(eq(expectedInquiries.id, id)).returning();
    return inquiry;
  }

  async deleteExpectedInquiry(id: string): Promise<void> {
    await db.delete(expectedInquiries).where(eq(expectedInquiries.id, id));
  }

  // Loyalty Rewards Methods
  async getLoyaltyReward(id: string): Promise<LoyaltyReward | undefined> {
    const [reward] = await db.select().from(loyaltyRewards).where(eq(loyaltyRewards.id, id));
    return reward;
  }

  async getLoyaltyRewardsByCustomer(customerId: string): Promise<LoyaltyReward[]> {
    return await db.select().from(loyaltyRewards)
      .where(eq(loyaltyRewards.customerId, customerId))
      .orderBy(desc(loyaltyRewards.earnedAt));
  }

  async getAllLoyaltyRewards(): Promise<LoyaltyReward[]> {
    return await db.select().from(loyaltyRewards).orderBy(desc(loyaltyRewards.earnedAt));
  }

  async getPendingLoyaltyRewards(): Promise<LoyaltyReward[]> {
    return await db.select().from(loyaltyRewards)
      .where(sql`${loyaltyRewards.status} IN ('Earned', 'Notified')`)
      .orderBy(desc(loyaltyRewards.earnedAt));
  }

  async getUnredeemedRewardsByCustomer(customerId: string): Promise<LoyaltyReward[]> {
    return await db.select().from(loyaltyRewards)
      .where(and(
        eq(loyaltyRewards.customerId, customerId),
        sql`${loyaltyRewards.status} IN ('Earned', 'Notified')`
      ))
      .orderBy(desc(loyaltyRewards.earnedAt));
  }

  async createLoyaltyReward(reward: InsertLoyaltyReward): Promise<LoyaltyReward> {
    const [created] = await db.insert(loyaltyRewards).values(reward).returning();
    return created;
  }

  async updateLoyaltyReward(id: string, data: Partial<InsertLoyaltyReward>): Promise<LoyaltyReward | undefined> {
    const [reward] = await db.update(loyaltyRewards).set(data).where(eq(loyaltyRewards.id, id)).returning();
    return reward;
  }

  async redeemLoyaltyReward(id: string, jobId: string): Promise<LoyaltyReward | undefined> {
    const [reward] = await db.update(loyaltyRewards).set({
      status: 'Redeemed',
      redeemedAt: new Date(),
      redeemedJobId: jobId
    }).where(eq(loyaltyRewards.id, id)).returning();
    
    // Update customer stats
    if (reward) {
      await db.update(customerServiceStats).set({
        totalRewardsRedeemed: sql`${customerServiceStats.totalRewardsRedeemed} + 1`,
        updatedAt: new Date()
      }).where(eq(customerServiceStats.customerId, reward.customerId));
    }
    
    return reward;
  }

  // Customer Service Stats Methods
  async getCustomerServiceStats(customerId: string): Promise<CustomerServiceStats | undefined> {
    const [stats] = await db.select().from(customerServiceStats)
      .where(eq(customerServiceStats.customerId, customerId));
    return stats;
  }

  async getAllCustomerServiceStats(): Promise<CustomerServiceStats[]> {
    return await db.select().from(customerServiceStats)
      .orderBy(desc(customerServiceStats.totalServices));
  }

  async incrementCustomerServices(customerId: string, vehicleId?: string): Promise<{ stats: CustomerServiceStats; newReward: LoyaltyReward | null }> {
    // Get or create customer stats
    let stats = await this.getCustomerServiceStats(customerId);
    
    if (!stats) {
      // Create new stats record
      const [newStats] = await db.insert(customerServiceStats).values({
        customerId,
        totalServices: 1,
        lastServiceDate: new Date()
      }).returning();
      stats = newStats;
    } else {
      // Increment existing stats
      const [updatedStats] = await db.update(customerServiceStats).set({
        totalServices: stats.totalServices + 1,
        lastServiceDate: new Date(),
        updatedAt: new Date()
      }).where(eq(customerServiceStats.customerId, customerId)).returning();
      stats = updatedStats;
    }

    // Check if eligible for reward (every 10th service)
    let newReward: LoyaltyReward | null = null;
    if (stats.totalServices % 10 === 0) {
      // Create a new loyalty reward
      newReward = await this.createLoyaltyReward({
        customerId,
        vehicleId: vehicleId || undefined,
        serviceNumber: stats.totalServices,
        rewardType: 'Free General Service',
        status: 'Earned'
      });
      
      // Update rewards count
      await db.update(customerServiceStats).set({
        totalRewardsEarned: stats.totalRewardsEarned + 1,
        updatedAt: new Date()
      }).where(eq(customerServiceStats.customerId, customerId));
    }

    return { stats, newReward };
  }

  // Care Tips Subscriptions
  async getCareTipsSubscription(customerId: string): Promise<CareTipsSubscription | undefined> {
    const [subscription] = await db.select().from(careTipsSubscriptions)
      .where(eq(careTipsSubscriptions.customerId, customerId));
    return subscription;
  }

  async getAllCareTipsSubscriptions(): Promise<CareTipsSubscription[]> {
    return await db.select().from(careTipsSubscriptions)
      .orderBy(desc(careTipsSubscriptions.createdAt));
  }

  async getActiveCareTipsSubscriptions(): Promise<CareTipsSubscription[]> {
    return await db.select().from(careTipsSubscriptions)
      .where(eq(careTipsSubscriptions.isSubscribed, true))
      .orderBy(desc(careTipsSubscriptions.createdAt));
  }

  async getSubscriptionsDueForTips(): Promise<CareTipsSubscription[]> {
    const now = new Date();
    return await db.select().from(careTipsSubscriptions)
      .where(and(
        eq(careTipsSubscriptions.isSubscribed, true),
        sql`(${careTipsSubscriptions.nextScheduledAt} IS NULL OR ${careTipsSubscriptions.nextScheduledAt} <= ${now})`
      ));
  }

  async createCareTipsSubscription(subscription: InsertCareTipsSubscription): Promise<CareTipsSubscription> {
    const nextScheduledAt = new Date();
    nextScheduledAt.setDate(nextScheduledAt.getDate() + (subscription.sendIntervalDays || 2));
    
    const [created] = await db.insert(careTipsSubscriptions).values({
      ...subscription,
      nextScheduledAt,
      subscribedAt: new Date()
    }).returning();
    return created;
  }

  async updateCareTipsSubscription(customerId: string, data: Partial<InsertCareTipsSubscription>): Promise<CareTipsSubscription | undefined> {
    const [subscription] = await db.update(careTipsSubscriptions)
      .set(data)
      .where(eq(careTipsSubscriptions.customerId, customerId))
      .returning();
    return subscription;
  }

  async subscribeCustomer(customerId: string, city?: string): Promise<CareTipsSubscription> {
    const existing = await this.getCareTipsSubscription(customerId);
    
    if (existing) {
      const nextScheduledAt = new Date();
      nextScheduledAt.setDate(nextScheduledAt.getDate() + existing.sendIntervalDays);
      
      const [updated] = await db.update(careTipsSubscriptions).set({
        isSubscribed: true,
        subscribedAt: new Date(),
        unsubscribedAt: null,
        nextScheduledAt,
        city: city || existing.city
      }).where(eq(careTipsSubscriptions.customerId, customerId)).returning();
      return updated;
    }
    
    return await this.createCareTipsSubscription({
      customerId,
      isSubscribed: true,
      city: city || 'Karachi'
    });
  }

  async unsubscribeCustomer(customerId: string): Promise<CareTipsSubscription | undefined> {
    const [subscription] = await db.update(careTipsSubscriptions).set({
      isSubscribed: false,
      unsubscribedAt: new Date(),
      nextScheduledAt: null
    }).where(eq(careTipsSubscriptions.customerId, customerId)).returning();
    return subscription;
  }

  // Care Tips Sent Log
  async logCareTipSent(log: InsertCareTipsSentLog): Promise<CareTipsSentLog> {
    const [created] = await db.insert(careTipsSentLog).values(log).returning();
    
    // Update subscription stats
    await db.update(careTipsSubscriptions).set({
      totalTipsSent: sql`${careTipsSubscriptions.totalTipsSent} + 1`,
      lastTipSentAt: new Date(),
      nextScheduledAt: sql`NOW() + INTERVAL '2 days'`
    }).where(eq(careTipsSubscriptions.customerId, log.customerId));
    
    return created;
  }

  async getCareTipsLogByCustomer(customerId: string): Promise<CareTipsSentLog[]> {
    return await db.select().from(careTipsSentLog)
      .where(eq(careTipsSentLog.customerId, customerId))
      .orderBy(desc(careTipsSentLog.sentAt));
  }

  async getTotalTipsSentToday(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(careTipsSentLog)
      .where(gte(careTipsSentLog.sentAt, today));
    
    return result[0]?.count || 0;
  }

  // Customer QR Profiles
  async getCustomerQrProfile(customerId: string): Promise<CustomerQrProfile | undefined> {
    const [profile] = await db.select().from(customerQrProfiles)
      .where(eq(customerQrProfiles.customerId, customerId));
    return profile;
  }

  async getCustomerQrProfileByToken(qrToken: string): Promise<CustomerQrProfile | undefined> {
    const [profile] = await db.select().from(customerQrProfiles)
      .where(and(
        eq(customerQrProfiles.qrToken, qrToken),
        eq(customerQrProfiles.isActive, true)
      ));
    return profile;
  }

  async getCustomerQrProfileByPublicId(publicId: string): Promise<CustomerQrProfile | undefined> {
    const [profile] = await db.select().from(customerQrProfiles)
      .where(eq(customerQrProfiles.publicId, publicId));
    return profile;
  }

  async createCustomerQrProfile(profile: InsertCustomerQrProfile): Promise<CustomerQrProfile> {
    const [created] = await db.insert(customerQrProfiles).values(profile).returning();
    return created;
  }

  async updateCustomerQrProfile(customerId: string, data: Partial<InsertCustomerQrProfile>): Promise<CustomerQrProfile | undefined> {
    const [updated] = await db.update(customerQrProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(customerQrProfiles.customerId, customerId))
      .returning();
    return updated;
  }

  async regenerateQrToken(customerId: string): Promise<CustomerQrProfile | undefined> {
    const newToken = crypto.randomUUID().replace(/-/g, '');
    const [updated] = await db.update(customerQrProfiles)
      .set({ qrToken: newToken, updatedAt: new Date() })
      .where(eq(customerQrProfiles.customerId, customerId))
      .returning();
    return updated;
  }

  async incrementQrScans(customerId: string): Promise<CustomerQrProfile | undefined> {
    const [updated] = await db.update(customerQrProfiles).set({
      totalScans: sql`${customerQrProfiles.totalScans} + 1`,
      lastScannedAt: new Date(),
      updatedAt: new Date()
    }).where(eq(customerQrProfiles.customerId, customerId)).returning();
    return updated;
  }

  async getNextPublicId(): Promise<string> {
    const year = new Date().getFullYear();
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(customerQrProfiles);
    const count = (result[0]?.count || 0) + 1;
    return `NTA-${year}-${String(count).padStart(4, '0')}`;
  }

  // Vehicle Access Requests
  async getVehicleAccessRequest(id: string): Promise<VehicleAccessRequest | undefined> {
    const [request] = await db.select().from(vehicleAccessRequests)
      .where(eq(vehicleAccessRequests.id, id));
    return request;
  }

  async getVehicleAccessRequestsByVehicle(vehicleId: string): Promise<VehicleAccessRequest[]> {
    return await db.select().from(vehicleAccessRequests)
      .where(eq(vehicleAccessRequests.vehicleId, vehicleId))
      .orderBy(desc(vehicleAccessRequests.createdAt));
  }

  async getVehicleAccessRequestsByCustomer(customerId: string): Promise<VehicleAccessRequest[]> {
    return await db.select().from(vehicleAccessRequests)
      .where(eq(vehicleAccessRequests.customerId, customerId))
      .orderBy(desc(vehicleAccessRequests.createdAt));
  }

  async getAllVehicleAccessRequests(): Promise<VehicleAccessRequest[]> {
    return await db.select().from(vehicleAccessRequests)
      .orderBy(desc(vehicleAccessRequests.createdAt));
  }

  async getPendingVehicleAccessRequests(): Promise<VehicleAccessRequest[]> {
    return await db.select().from(vehicleAccessRequests)
      .where(eq(vehicleAccessRequests.status, 'Pending'))
      .orderBy(desc(vehicleAccessRequests.createdAt));
  }

  async createVehicleAccessRequest(request: InsertVehicleAccessRequest): Promise<VehicleAccessRequest> {
    const [created] = await db.insert(vehicleAccessRequests).values(request).returning();
    return created;
  }

  async updateVehicleAccessRequest(id: string, data: Partial<InsertVehicleAccessRequest>): Promise<VehicleAccessRequest | undefined> {
    const [updated] = await db.update(vehicleAccessRequests)
      .set(data)
      .where(eq(vehicleAccessRequests.id, id))
      .returning();
    return updated;
  }

  // Public Vehicle Data (limited info for QR scans)
  async getPublicVehicleData(qrToken: string, vehicleId?: string): Promise<{
    customer: { name: string; publicId: string };
    vehicles: Array<{
      id: string;
      make: string;
      model: string;
      year: number;
      plate: string;
      color: string;
      lastService?: { date: string; description: string; status: string };
      pendingWork?: Array<{ description: string; priority: string }>;
      currentStatus?: string;
      latestInspection?: { date: string; overallScore: number; type: string };
    }>;
  } | null> {
    // Find the QR profile
    const profile = await this.getCustomerQrProfileByToken(qrToken);
    if (!profile || !profile.publicAccessEnabled) return null;

    // Increment scan count
    await this.incrementQrScans(profile.customerId);

    // Get customer (limited info)
    const customer = await this.getCustomer(profile.customerId);
    if (!customer) return null;

    // Get vehicles
    let customerVehicles = await this.getVehiclesByCustomer(profile.customerId);
    if (vehicleId) {
      customerVehicles = customerVehicles.filter(v => v.id === vehicleId);
    }

    const vehicleData = await Promise.all(customerVehicles.map(async (vehicle) => {
      // Get last completed service
      const allJobs = await this.getJobsByVehicle(vehicle.id);
      const completedJobs = allJobs.filter(j => j.status === 'Completed' || j.status === 'Checked Out');
      const lastCompletedJob = completedJobs[0];
      
      // Get pending work (followups)
      const followups = await this.getJobFollowupsByVehicle(vehicle.id);
      const openFollowups = followups.filter(f => f.status === 'Pending' || f.status === 'Scheduled');
      
      // Get current active job status
      const activeJob = allJobs.find(j => !['Completed', 'Checked Out', 'Cancelled'].includes(j.status));
      
      // Get latest inspection
      const inspectionsList = await this.getInspectionsByVehicle(vehicle.id);
      const latestInspection = inspectionsList[0];
      
      let overallScore = 0;
      if (latestInspection?.data && typeof latestInspection.data === 'object') {
        const values = Object.values(latestInspection.data as Record<string, number>);
        if (values.length > 0) {
          overallScore = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
        }
      }

      return {
        id: vehicle.id,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        plate: vehicle.plate,
        color: vehicle.color,
        lastService: lastCompletedJob ? {
          date: lastCompletedJob.completionDate?.toISOString() || lastCompletedJob.createdAt.toISOString(),
          description: lastCompletedJob.notes || 'General Service',
          status: lastCompletedJob.status
        } : undefined,
        pendingWork: openFollowups.map(f => ({
          description: f.description,
          priority: f.priority
        })),
        currentStatus: activeJob?.status,
        latestInspection: latestInspection ? {
          date: latestInspection.createdAt.toISOString(),
          overallScore,
          type: latestInspection.type
        } : undefined
      };
    }));

    return {
      customer: { name: customer.name, publicId: profile.publicId },
      vehicles: vehicleData
    };
  }

  // FAQ Categories
  async getFaqCategory(id: string): Promise<FaqCategory | undefined> {
    const [category] = await db.select().from(faqCategories).where(eq(faqCategories.id, id));
    return category;
  }

  async getAllFaqCategories(): Promise<FaqCategory[]> {
    return await db.select().from(faqCategories).orderBy(faqCategories.order);
  }

  async getActiveFaqCategories(): Promise<FaqCategory[]> {
    return await db.select().from(faqCategories)
      .where(eq(faqCategories.isActive, true))
      .orderBy(faqCategories.order);
  }

  async createFaqCategory(category: InsertFaqCategory): Promise<FaqCategory> {
    const [created] = await db.insert(faqCategories).values(category).returning();
    return created;
  }

  async updateFaqCategory(id: string, data: Partial<InsertFaqCategory>): Promise<FaqCategory | undefined> {
    const [updated] = await db.update(faqCategories)
      .set(data)
      .where(eq(faqCategories.id, id))
      .returning();
    return updated;
  }

  async deleteFaqCategory(id: string): Promise<void> {
    await db.delete(faqCategories).where(eq(faqCategories.id, id));
  }

  // FAQ Items
  async getFaqItem(id: string): Promise<FaqItem | undefined> {
    const [item] = await db.select().from(faqItems).where(eq(faqItems.id, id));
    return item;
  }

  async getAllFaqItems(): Promise<FaqItem[]> {
    return await db.select().from(faqItems).orderBy(faqItems.order);
  }

  async getActiveFaqItems(): Promise<FaqItem[]> {
    return await db.select().from(faqItems)
      .where(eq(faqItems.isActive, true))
      .orderBy(faqItems.order);
  }

  async getFaqItemsByCategory(categoryId: string): Promise<FaqItem[]> {
    return await db.select().from(faqItems)
      .where(and(eq(faqItems.categoryId, categoryId), eq(faqItems.isActive, true)))
      .orderBy(faqItems.order);
  }

  async searchFaqItems(query: string): Promise<FaqItem[]> {
    const lowerQuery = query.toLowerCase();
    const allItems = await this.getActiveFaqItems();
    
    // Search by keywords, question, and answer
    return allItems.filter(item => {
      const questionMatch = item.question.toLowerCase().includes(lowerQuery);
      const answerMatch = item.answer.toLowerCase().includes(lowerQuery);
      const keywordMatch = item.keywords?.some(k => k.toLowerCase().includes(lowerQuery) || lowerQuery.includes(k.toLowerCase()));
      return questionMatch || answerMatch || keywordMatch;
    }).sort((a, b) => {
      // Prioritize keyword matches
      const aKeywordMatch = a.keywords?.some(k => lowerQuery.includes(k.toLowerCase()));
      const bKeywordMatch = b.keywords?.some(k => lowerQuery.includes(k.toLowerCase()));
      if (aKeywordMatch && !bKeywordMatch) return -1;
      if (!aKeywordMatch && bKeywordMatch) return 1;
      return 0;
    });
  }

  async createFaqItem(item: InsertFaqItem): Promise<FaqItem> {
    const [created] = await db.insert(faqItems).values(item).returning();
    return created;
  }

  async updateFaqItem(id: string, data: Partial<InsertFaqItem>): Promise<FaqItem | undefined> {
    const [updated] = await db.update(faqItems)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(faqItems.id, id))
      .returning();
    return updated;
  }

  async deleteFaqItem(id: string): Promise<void> {
    await db.delete(faqItems).where(eq(faqItems.id, id));
  }

  async incrementFaqHelpful(id: string, helpful: boolean): Promise<FaqItem | undefined> {
    const item = await this.getFaqItem(id);
    if (!item) return undefined;

    const updates = helpful 
      ? { helpfulCount: item.helpfulCount + 1 }
      : { notHelpfulCount: item.notHelpfulCount + 1 };

    const [updated] = await db.update(faqItems)
      .set(updates)
      .where(eq(faqItems.id, id))
      .returning();
    return updated;
  }

  // Chat Sessions
  async getChatSession(id: string): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, id));
    return session;
  }

  async getChatSessionByToken(token: string): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions)
      .where(eq(chatSessions.sessionToken, token));
    return session;
  }

  async getChatSessionsByCustomer(customerId: string): Promise<ChatSession[]> {
    return await db.select().from(chatSessions)
      .where(eq(chatSessions.customerId, customerId))
      .orderBy(desc(chatSessions.startedAt));
  }

  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const [created] = await db.insert(chatSessions).values(session).returning();
    return created;
  }

  async endChatSession(id: string): Promise<ChatSession | undefined> {
    const [updated] = await db.update(chatSessions)
      .set({ isActive: false, endedAt: new Date() })
      .where(eq(chatSessions.id, id))
      .returning();
    return updated;
  }

  async incrementSessionMessageCount(id: string): Promise<ChatSession | undefined> {
    const session = await this.getChatSession(id);
    if (!session) return undefined;

    const [updated] = await db.update(chatSessions)
      .set({ messageCount: session.messageCount + 1 })
      .where(eq(chatSessions.id, id))
      .returning();
    return updated;
  }

  // Chat Messages
  async getChatMessagesBySession(sessionId: string): Promise<ChatMessage[]> {
    return await db.select().from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(chatMessages.createdAt);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [created] = await db.insert(chatMessages).values(message).returning();
    // Increment session message count
    await this.incrementSessionMessageCount(message.sessionId);
    return created;
  }
}

export const storage = new DbStorage();
