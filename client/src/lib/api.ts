import type { Customer, Vehicle, Job, Inspection, Invoice } from "@shared/schema";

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
    getById: (id: string): Promise<Vehicle> => fetchAPI(`/vehicles/${id}`),
    
    create: (data: any): Promise<Vehicle> =>
      fetchAPI("/vehicles", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  jobs: {
    getAll: (): Promise<Job[]> => fetchAPI("/jobs"),
    
    getById: (id: string): Promise<Job> => fetchAPI(`/jobs/${id}`),
    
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
  },

  inspections: {
    getByJob: (jobId: string): Promise<Inspection[]> =>
      fetchAPI(`/inspections/job/${jobId}`),
    
    create: (data: any): Promise<Inspection> =>
      fetchAPI("/inspections", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  invoices: {
    getById: (id: string): Promise<Invoice> => fetchAPI(`/invoices/${id}`),
    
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
};
