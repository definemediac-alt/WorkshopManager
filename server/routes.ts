import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCustomerSchema, insertVehicleSchema, insertJobSchema, insertInspectionSchema, insertInvoiceSchema } from "@shared/schema";
import bcrypt from "bcrypt";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Authentication Routes
  app.post("/api/auth/staff/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session!.userId = user.id;
      req.session!.userType = "staff";
      
      res.json({ success: true, user: { id: user.id, username: user.username } });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/customer/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      const customer = await storage.getCustomerByUsername(username);
      
      if (!customer || !customer.password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const match = await bcrypt.compare(password, customer.password);
      if (!match) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session!.customerId = customer.id;
      req.session!.userType = "customer";
      
      res.json({ success: true, customer: { id: customer.id, name: customer.name } });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session?.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (req.session?.userId) {
      const user = await storage.getUser(req.session.userId);
      return res.json({ type: "staff", user: { id: user?.id, username: user?.username } });
    }
    
    if (req.session?.customerId) {
      const customer = await storage.getCustomer(req.session.customerId);
      return res.json({ type: "customer", customer: { id: customer?.id, name: customer?.name } });
    }
    
    res.status(401).json({ error: "Not authenticated" });
  });

  // Customer Routes
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getAllCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.get("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customer" });
    }
  });

  app.get("/api/customers/:id/vehicles", async (req, res) => {
    try {
      const vehicles = await storage.getVehiclesByCustomer(req.params.id);
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

  app.get("/api/customers/:id/jobs", async (req, res) => {
    try {
      const jobs = await storage.getJobsByCustomer(req.params.id);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  app.get("/api/customers/:id/invoices", async (req, res) => {
    try {
      const invoices = await storage.getInvoicesByCustomer(req.params.id);
      res.json(invoices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const validData = insertCustomerSchema.parse(req.body);
      
      if (validData.password) {
        validData.password = await bcrypt.hash(validData.password, 10);
      }
      
      const customer = await storage.createCustomer(validData);
      res.status(201).json(customer);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create customer" });
    }
  });

  app.patch("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.updateCustomer(req.params.id, req.body);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ error: "Failed to update customer" });
    }
  });

  app.get("/api/customers/search/plate/:plate", async (req, res) => {
    try {
      const vehicle = await storage.getVehicleByPlate(req.params.plate);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      const customer = await storage.getCustomer(vehicle.customerId);
      res.json({ customer, vehicle });
    } catch (error) {
      res.status(500).json({ error: "Search failed" });
    }
  });

  // Vehicle Routes
  app.get("/api/vehicles/:id", async (req, res) => {
    try {
      const vehicle = await storage.getVehicle(req.params.id);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle" });
    }
  });

  app.post("/api/vehicles", async (req, res) => {
    try {
      const validData = insertVehicleSchema.parse(req.body);
      const vehicle = await storage.createVehicle(validData);
      res.status(201).json(vehicle);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create vehicle" });
    }
  });

  // Job Routes
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getAllActiveJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch job" });
    }
  });

  app.post("/api/jobs", async (req, res) => {
    try {
      const validData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(validData);
      res.status(201).json(job);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create job" });
    }
  });

  app.patch("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.updateJob(req.params.id, req.body);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to update job" });
    }
  });

  // Inspection Routes
  app.get("/api/inspections/job/:jobId", async (req, res) => {
    try {
      const inspections = await storage.getInspectionsByJob(req.params.jobId);
      res.json(inspections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inspections" });
    }
  });

  app.post("/api/inspections", async (req, res) => {
    try {
      const validData = insertInspectionSchema.parse(req.body);
      const inspection = await storage.createInspection(validData);
      res.status(201).json(inspection);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create inspection" });
    }
  });

  // Invoice Routes
  app.get("/api/invoices/:id", async (req, res) => {
    try {
      const invoice = await storage.getInvoice(req.params.id);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoice" });
    }
  });

  app.post("/api/invoices", async (req, res) => {
    try {
      const validData = insertInvoiceSchema.parse(req.body);
      const invoice = await storage.createInvoice(validData);
      res.status(201).json(invoice);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create invoice" });
    }
  });

  app.patch("/api/invoices/:id", async (req, res) => {
    try {
      const invoice = await storage.updateInvoice(req.params.id, req.body);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      res.status(500).json({ error: "Failed to update invoice" });
    }
  });

  return httpServer;
}
