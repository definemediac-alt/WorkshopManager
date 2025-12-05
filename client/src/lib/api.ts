import type { Customer, Vehicle, Job, Inspection, Invoice, Technician, Inventory, InventoryUsage, VehicleSticker, JobTimeline, ServiceReminder, JobFollowup, ExpectedInquiry } from "@shared/schema";

const API_BASE = "/api";

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  auth: {
    staffLogin: (username: string, password: string) =>
      fetchAPI("/auth/staff/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      }),
    
    customerLogin: (username: string, password: string) =>
      fetchAPI("/auth/customer/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      }),
    
    logout: () => fetchAPI("/auth/logout", { method: "POST" }),
    
    getMe: () => fetchAPI("/auth/me"),
  },

  dashboard: {
    getStats: (): Promise<{
      activeJobs: number;
      completedToday: number;
      pendingCheckins: number;
      lowStockItems: number;
      totalRevenue: number;
      monthlyRevenue: number;
    }> => fetchAPI("/dashboard/stats"),
  },

  technicians: {
    getAll: (): Promise<Technician[]> => fetchAPI("/technicians"),
    
    getById: (id: string): Promise<Technician> => fetchAPI(`/technicians/${id}`),
    
    create: (data: any): Promise<Technician> =>
      fetchAPI("/technicians", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<Technician> =>
      fetchAPI(`/technicians/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  customers: {
    getAll: (): Promise<Customer[]> => fetchAPI("/customers"),
    
    getById: (id: string): Promise<Customer> => fetchAPI(`/customers/${id}`),
    
    getVehicles: (id: string): Promise<Vehicle[]> => fetchAPI(`/customers/${id}/vehicles`),
    
    getJobs: (id: string): Promise<Job[]> => fetchAPI(`/customers/${id}/jobs`),
    
    getInvoices: (id: string): Promise<Invoice[]> => fetchAPI(`/customers/${id}/invoices`),
    
    create: (data: any): Promise<Customer> =>
      fetchAPI("/customers", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<Customer> =>
      fetchAPI(`/customers/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    
    searchByPlate: (plate: string): Promise<{ customer: Customer; vehicle: Vehicle }> =>
      fetchAPI(`/customers/search/plate/${plate}`),
  },

  vehicles: {
    getAll: (): Promise<Vehicle[]> => fetchAPI("/vehicles"),
    
    getById: (id: string): Promise<Vehicle> => fetchAPI(`/vehicles/${id}`),
    
    getByCustomer: (customerId: string): Promise<Vehicle[]> => 
      fetchAPI(`/vehicles/customer/${customerId}`),
    
    getInspections: (id: string): Promise<Inspection[]> => fetchAPI(`/vehicles/${id}/inspections`),
    
    getConditionComparison: (id: string): Promise<{
      currentInspection: {
        id: string;
        type: string;
        data: Record<string, any>;
        overallScore: number | null;
        createdAt: string;
      } | null;
      previousInspection: {
        id: string;
        type: string;
        data: Record<string, any>;
        overallScore: number | null;
        createdAt: string;
      } | null;
      hasHistory: boolean;
      totalInspections: number;
    }> => fetchAPI(`/vehicles/${id}/condition-comparison`),
    
    create: (data: any): Promise<Vehicle> =>
      fetchAPI("/vehicles", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  jobs: {
    getAll: (): Promise<Job[]> => fetchAPI("/jobs"),
    
    getById: (id: string): Promise<Job> => fetchAPI(`/jobs/${id}`),
    
    getTimeline: (id: string): Promise<JobTimeline[]> => fetchAPI(`/jobs/${id}/timeline`),
    
    create: (data: any): Promise<Job> =>
      fetchAPI("/jobs", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<Job> =>
      fetchAPI(`/jobs/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    
    addTimelineEvent: (jobId: string, data: any): Promise<JobTimeline> =>
      fetchAPI(`/jobs/${jobId}/timeline`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    checkout: (id: string): Promise<Job> =>
      fetchAPI(`/jobs/${id}/checkout`, {
        method: "POST",
      }),
  },

  inspections: {
    getById: (id: string): Promise<Inspection> => fetchAPI(`/inspections/${id}`),
    
    getByJob: (jobId: string): Promise<Inspection[]> =>
      fetchAPI(`/inspections/job/${jobId}`),
    
    create: (data: any): Promise<Inspection> =>
      fetchAPI("/inspections", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  invoices: {
    getAll: (): Promise<Invoice[]> => fetchAPI("/invoices"),
    
    getById: (id: string): Promise<Invoice> => fetchAPI(`/invoices/${id}`),
    
    getNextNumber: (): Promise<{ invoiceNumber: string }> => fetchAPI("/invoices/next-number"),
    
    create: (data: any): Promise<Invoice> =>
      fetchAPI("/invoices", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<Invoice> =>
      fetchAPI(`/invoices/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  inventory: {
    getAll: (): Promise<Inventory[]> => fetchAPI("/inventory"),
    
    getLowStock: (): Promise<Inventory[]> => fetchAPI("/inventory/low-stock"),
    
    getCriticalStock: (): Promise<Inventory[]> => fetchAPI("/inventory/critical-stock"),
    
    getById: (id: string): Promise<Inventory> => fetchAPI(`/inventory/${id}`),
    
    create: (data: any): Promise<Inventory> =>
      fetchAPI("/inventory", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<Inventory> =>
      fetchAPI(`/inventory/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    
    recordUsage: (data: any): Promise<InventoryUsage> =>
      fetchAPI("/inventory/usage", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  stickers: {
    getByVehicle: (vehicleId: string): Promise<VehicleSticker> =>
      fetchAPI(`/stickers/vehicle/${vehicleId}`),
    
    verify: (qrCode: string): Promise<{
      sticker: VehicleSticker;
      vehicle: Vehicle;
      customer: { name: string; phone: string };
      lastInspection: Inspection | null;
    }> => fetchAPI(`/stickers/verify/${qrCode}`),
    
    create: (data: any): Promise<VehicleSticker> =>
      fetchAPI("/stickers", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<VehicleSticker> =>
      fetchAPI(`/stickers/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  reminders: {
    getAll: (): Promise<ServiceReminder[]> => fetchAPI("/reminders"),
    
    getPending: (): Promise<ServiceReminder[]> => fetchAPI("/reminders/pending"),
    
    getByCustomer: (customerId: string): Promise<ServiceReminder[]> =>
      fetchAPI(`/reminders/customer/${customerId}`),
    
    getByVehicle: (vehicleId: string): Promise<ServiceReminder[]> =>
      fetchAPI(`/reminders/vehicle/${vehicleId}`),
    
    generate: (vehicleId: string): Promise<ServiceReminder[]> =>
      fetchAPI(`/reminders/generate/${vehicleId}`, {
        method: "POST",
      }),
    
    create: (data: any): Promise<ServiceReminder> =>
      fetchAPI("/reminders", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<ServiceReminder> =>
      fetchAPI(`/reminders/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    
    delete: (id: string): Promise<{ success: boolean }> =>
      fetchAPI(`/reminders/${id}`, {
        method: "DELETE",
      }),

    // WhatsApp functionality
    getWhatsAppPending: (): Promise<ServiceReminder[]> => 
      fetchAPI("/reminders/whatsapp/pending"),
    
    sendWhatsApp: (id: string): Promise<{
      success: boolean;
      whatsappLink: string;
      message: string;
      reminder: ServiceReminder;
    }> => fetchAPI(`/reminders/${id}/whatsapp/send`, {
        method: "POST",
      }),
    
    markWhatsAppSent: (id: string, attempts?: number): Promise<ServiceReminder> =>
      fetchAPI(`/reminders/${id}/whatsapp/mark-sent`, {
        method: "POST",
        body: JSON.stringify({ attempts }),
      }),
  },

  followups: {
    getAll: (): Promise<JobFollowup[]> => fetchAPI("/followups"),
    
    getByJob: (jobId: string): Promise<JobFollowup[]> => 
      fetchAPI(`/followups/job/${jobId}`),
    
    getByVehicle: (vehicleId: string): Promise<JobFollowup[]> => 
      fetchAPI(`/followups/vehicle/${vehicleId}`),
    
    getByCustomer: (customerId: string): Promise<JobFollowup[]> => 
      fetchAPI(`/followups/customer/${customerId}`),
    
    getDue: (): Promise<JobFollowup[]> => fetchAPI("/followups/due"),
    
    create: (data: any): Promise<JobFollowup> =>
      fetchAPI("/followups", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<JobFollowup> =>
      fetchAPI(`/followups/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    
    delete: (id: string): Promise<{ success: boolean }> =>
      fetchAPI(`/followups/${id}`, {
        method: "DELETE",
      }),
    
    complete: (id: string): Promise<JobFollowup> =>
      fetchAPI(`/followups/${id}/complete`, {
        method: "POST",
      }),
    
    generateReminders: (): Promise<{
      success: boolean;
      count: number;
      reminders: ServiceReminder[];
    }> => fetchAPI("/followups/generate-reminders", {
        method: "POST",
      }),
  },

  certificateRequests: {
    getAll: (): Promise<any[]> => fetchAPI("/certificate-requests"),
    
    getByCustomer: (customerId: string): Promise<any[]> => 
      fetchAPI(`/certificate-requests/customer/${customerId}`),
    
    create: (data: { vehicleId: string; customerId: string }): Promise<any> =>
      fetchAPI("/certificate-requests", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<any> =>
      fetchAPI(`/certificate-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  inquiries: {
    getAll: (): Promise<ExpectedInquiry[]> => fetchAPI("/inquiries"),
    
    getPending: (): Promise<ExpectedInquiry[]> => fetchAPI("/inquiries/pending"),
    
    getNeedingReminder: (): Promise<ExpectedInquiry[]> => fetchAPI("/inquiries/needing-reminder"),
    
    getById: (id: string): Promise<ExpectedInquiry> => fetchAPI(`/inquiries/${id}`),
    
    create: (data: any): Promise<ExpectedInquiry> =>
      fetchAPI("/inquiries", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any): Promise<ExpectedInquiry> =>
      fetchAPI(`/inquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    
    markVisited: (id: string): Promise<ExpectedInquiry> =>
      fetchAPI(`/inquiries/${id}/visited`, {
        method: "POST",
      }),
    
    disableReminders: (id: string): Promise<ExpectedInquiry> =>
      fetchAPI(`/inquiries/${id}/disable`, {
        method: "POST",
      }),
    
    sendReminder: (id: string): Promise<{
      success: boolean;
      inquiry: ExpectedInquiry;
      message: string;
    }> => fetchAPI(`/inquiries/${id}/send-reminder`, {
        method: "POST",
      }),
    
    delete: (id: string): Promise<{ success: boolean }> =>
      fetchAPI(`/inquiries/${id}`, {
        method: "DELETE",
      }),
  },

  loyalty: {
    getAllRewards: (): Promise<any[]> => fetchAPI("/loyalty/rewards"),
    
    getPendingRewards: (): Promise<any[]> => fetchAPI("/loyalty/rewards/pending"),
    
    getCustomerLoyalty: (customerId: string): Promise<{
      rewards: any[];
      stats: any | null;
    }> => fetchAPI(`/loyalty/customer/${customerId}`),
    
    getUnredeemedRewards: (customerId: string): Promise<any[]> => 
      fetchAPI(`/loyalty/customer/${customerId}/unredeemed`),
    
    getAllStats: (): Promise<any[]> => fetchAPI("/loyalty/stats"),
    
    notifyCustomer: (rewardId: string): Promise<{
      success: boolean;
      reward: any;
      whatsappUrl: string;
      message: string;
    }> => fetchAPI(`/loyalty/rewards/${rewardId}/notify`, {
        method: "POST",
      }),
    
    redeemReward: (rewardId: string, jobId: string): Promise<{
      success: boolean;
      reward: any;
    }> => fetchAPI(`/loyalty/rewards/${rewardId}/redeem`, {
        method: "POST",
        body: JSON.stringify({ jobId }),
      }),
    
    trackService: (customerId: string, vehicleId?: string, jobId?: string): Promise<{
      success: boolean;
      stats: any;
      newReward: any | null;
      nextRewardAt: number;
    }> => fetchAPI("/loyalty/track-service", {
        method: "POST",
        body: JSON.stringify({ customerId, vehicleId, jobId }),
      }),
  },

  careTips: {
    getAllSubscriptions: (): Promise<any[]> => fetchAPI("/care-tips/subscriptions"),
    
    getActiveSubscriptions: (): Promise<any[]> => fetchAPI("/care-tips/subscriptions/active"),
    
    getDueSubscriptions: (): Promise<any[]> => fetchAPI("/care-tips/subscriptions/due"),
    
    getCustomerSubscription: (customerId: string): Promise<{
      subscription: any | null;
      logs: any[];
    }> => fetchAPI(`/care-tips/customer/${customerId}`),
    
    subscribe: (customerId: string, city?: string): Promise<{
      success: boolean;
      subscription: any;
      whatsappUrl: string;
    }> => fetchAPI("/care-tips/subscribe", {
        method: "POST",
        body: JSON.stringify({ customerId, city }),
      }),
    
    unsubscribe: (customerId: string): Promise<{
      success: boolean;
      subscription: any;
    }> => fetchAPI("/care-tips/unsubscribe", {
        method: "POST",
        body: JSON.stringify({ customerId }),
      }),
    
    updatePreferences: (customerId: string, data: any): Promise<any> =>
      fetchAPI(`/care-tips/subscription/${customerId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    
    generateTips: (customerId: string, language?: string): Promise<{
      success: boolean;
      message: string;
      whatsappUrl: string;
      tips: any[];
      weather: any;
      airQuality: any;
    }> => fetchAPI(`/care-tips/generate/${customerId}`, {
        method: "POST",
        body: JSON.stringify({ language }),
      }),
    
    getStats: (): Promise<{
      totalSubscriptions: number;
      activeSubscriptions: number;
      tipsSentToday: number;
    }> => fetchAPI("/care-tips/stats"),
    
    bulkSend: (data: {
      subscriberIds?: string[];
      sendToAll?: boolean;
      language?: string;
      manualMessage?: string;
    }): Promise<{
      success: boolean;
      totalSent: number;
      totalRequested: number;
      results: Array<{
        customerId: string;
        customerName: string;
        phone: string;
        whatsappUrl: string;
        success: boolean;
      }>;
    }> => fetchAPI("/care-tips/bulk-send", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  qrProfiles: {
    getProfile: (customerId: string): Promise<{
      id: string;
      customerId: string;
      publicId: string;
      qrToken: string;
      isActive: boolean;
      publicAccessEnabled: boolean;
      totalScans: number;
      lastScannedAt: string | null;
    }> => fetchAPI(`/customers/${customerId}/qr-profile`),

    updateProfile: (customerId: string, data: {
      publicAccessEnabled?: boolean;
      isActive?: boolean;
    }): Promise<any> => fetchAPI(`/customers/${customerId}/qr-profile`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

    regenerateToken: (customerId: string): Promise<any> =>
      fetchAPI(`/customers/${customerId}/qr-profile/regenerate`, {
        method: "POST",
      }),
    
    validateToken: (qrToken: string): Promise<{
      customer: Customer;
      vehicles: Vehicle[];
      profile: {
        id: string;
        publicId: string;
        isActive: boolean;
      };
    }> => fetchAPI(`/qr/validate/${qrToken}`),
  },

  publicVerify: {
    getVehicleData: (qrToken: string, vehicleId?: string): Promise<{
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
    }> => fetchAPI(`/public/verify/${qrToken}${vehicleId ? `?vehicleId=${vehicleId}` : ''}`),

    getInspection: (qrToken: string, vehicleId: string): Promise<{
      id: string;
      type: string;
      date: string;
      data: Record<string, number>;
      vehicle: {
        make: string;
        model: string;
        year: number;
        plate: string;
      };
    }> => fetchAPI(`/public/verify/${qrToken}/inspection/${vehicleId}`),

    requestCertificate: (qrToken: string, data: {
      vehicleId: string;
      requesterName?: string;
      requesterPhone?: string;
      requesterEmail?: string;
      purpose?: string;
    }): Promise<{
      success: boolean;
      requestId: string;
      message: string;
    }> => fetchAPI(`/public/verify/${qrToken}/request-certificate`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  },

  vehicleAccessRequests: {
    getAll: (): Promise<any[]> => fetchAPI("/vehicle-access-requests"),
    getPendingCount: (): Promise<{ count: number }> => 
      fetchAPI("/vehicle-access-requests/pending/count"),
    update: (id: string, data: { status: string; adminNotes?: string }): Promise<any> =>
      fetchAPI(`/vehicle-access-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },
};
