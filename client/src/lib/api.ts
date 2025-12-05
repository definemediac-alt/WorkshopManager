import type { Customer, Vehicle, Job, Inspection, Invoice, Technician, Inventory, InventoryUsage, VehicleSticker, JobTimeline, ServiceReminder } from "@shared/schema";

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
  },
};
