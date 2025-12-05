import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCustomerSchema, insertVehicleSchema, insertJobSchema, insertInspectionSchema, insertInvoiceSchema, insertTechnicianSchema, insertInventorySchema, insertInventoryUsageSchema, insertVehicleStickerSchema, insertJobTimelineSchema } from "@shared/schema";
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
      return res.json({ type: "customer", customer: { id: customer?.id, name: customer?.name, username: customer?.username, phone: customer?.phone } });
    }
    
    res.status(401).json({ error: "Not authenticated" });
  });

  // Dashboard Stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Technician Routes
  app.get("/api/technicians", async (req, res) => {
    try {
      const technicians = await storage.getAllTechnicians();
      res.json(technicians);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch technicians" });
    }
  });

  app.get("/api/technicians/:id", async (req, res) => {
    try {
      const tech = await storage.getTechnician(req.params.id);
      if (!tech) {
        return res.status(404).json({ error: "Technician not found" });
      }
      res.json(tech);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch technician" });
    }
  });

  app.post("/api/technicians", async (req, res) => {
    try {
      const validData = insertTechnicianSchema.parse(req.body);
      const tech = await storage.createTechnician(validData);
      res.status(201).json(tech);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create technician" });
    }
  });

  app.patch("/api/technicians/:id", async (req, res) => {
    try {
      const tech = await storage.updateTechnician(req.params.id, req.body);
      if (!tech) {
        return res.status(404).json({ error: "Technician not found" });
      }
      res.json(tech);
    } catch (error) {
      res.status(500).json({ error: "Failed to update technician" });
    }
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

  app.get("/api/vehicles/:id/inspections", async (req, res) => {
    try {
      const inspections = await storage.getInspectionsByVehicle(req.params.id);
      res.json(inspections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inspections" });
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

  app.get("/api/jobs/:id/timeline", async (req, res) => {
    try {
      const timeline = await storage.getJobTimelineByJob(req.params.id);
      res.json(timeline);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch timeline" });
    }
  });

  app.post("/api/jobs", async (req, res) => {
    try {
      const validData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(validData);
      
      await storage.createJobTimeline({
        jobId: job.id,
        status: job.status,
        title: "Vehicle Checked In",
        description: "Customer dropped off vehicle for service",
      });
      
      res.status(201).json(job);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create job" });
    }
  });

  app.patch("/api/jobs/:id", async (req, res) => {
    try {
      const oldJob = await storage.getJob(req.params.id);
      const job = await storage.updateJob(req.params.id, req.body);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      
      if (oldJob && oldJob.status !== job.status) {
        await storage.createJobTimeline({
          jobId: job.id,
          status: job.status,
          title: job.status,
          description: `Status changed to ${job.status}`,
          technicianId: job.technicianId,
        });
      }
      
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to update job" });
    }
  });

  app.post("/api/jobs/:id/timeline", async (req, res) => {
    try {
      const validData = insertJobTimelineSchema.parse({
        ...req.body,
        jobId: req.params.id,
      });
      const event = await storage.createJobTimeline(validData);
      res.status(201).json(event);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create timeline event" });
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

  app.get("/api/inspections/:id", async (req, res) => {
    try {
      const inspection = await storage.getInspection(req.params.id);
      if (!inspection) {
        return res.status(404).json({ error: "Inspection not found" });
      }
      res.json(inspection);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inspection" });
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
  app.get("/api/invoices", async (req, res) => {
    try {
      const invoices = await storage.getAllInvoices();
      res.json(invoices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });

  app.get("/api/invoices/next-number", async (req, res) => {
    try {
      const number = await storage.getNextInvoiceNumber();
      res.json({ invoiceNumber: number });
    } catch (error) {
      res.status(500).json({ error: "Failed to get invoice number" });
    }
  });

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
      const invoiceNumber = await storage.getNextInvoiceNumber();
      const validData = insertInvoiceSchema.parse({
        ...req.body,
        invoiceNumber,
      });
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

  // Inventory Routes
  app.get("/api/inventory", async (req, res) => {
    try {
      const items = await storage.getAllInventory();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inventory" });
    }
  });

  app.get("/api/inventory/low-stock", async (req, res) => {
    try {
      const items = await storage.getLowStockItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch low stock items" });
    }
  });

  app.get("/api/inventory/critical-stock", async (req, res) => {
    try {
      const items = await storage.getCriticalStockItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch critical stock items" });
    }
  });

  app.get("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.getInventoryItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch item" });
    }
  });

  app.post("/api/inventory", async (req, res) => {
    try {
      const validData = insertInventorySchema.parse(req.body);
      const item = await storage.createInventoryItem(validData);
      res.status(201).json(item);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create item" });
    }
  });

  app.patch("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.updateInventoryItem(req.params.id, req.body);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to update item" });
    }
  });

  app.post("/api/inventory/usage", async (req, res) => {
    try {
      const validData = insertInventoryUsageSchema.parse(req.body);
      const usage = await storage.createInventoryUsage(validData);
      res.status(201).json(usage);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to record usage" });
    }
  });

  // Vehicle Sticker Routes
  app.get("/api/stickers/vehicle/:vehicleId", async (req, res) => {
    try {
      const sticker = await storage.getVehicleStickerByVehicle(req.params.vehicleId);
      if (!sticker) {
        return res.status(404).json({ error: "Sticker not found" });
      }
      res.json(sticker);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sticker" });
    }
  });

  app.get("/api/stickers/verify/:qrCode", async (req, res) => {
    try {
      const sticker = await storage.getVehicleStickerByQR(req.params.qrCode);
      if (!sticker) {
        return res.status(404).json({ error: "Invalid QR code" });
      }
      
      const vehicle = await storage.getVehicle(sticker.vehicleId);
      const customer = await storage.getCustomer(sticker.customerId);
      const inspections = await storage.getInspectionsByVehicle(sticker.vehicleId);
      
      res.json({
        sticker,
        vehicle,
        customer: { name: customer?.name, phone: customer?.phone },
        lastInspection: inspections[0] || null,
      });
    } catch (error) {
      res.status(500).json({ error: "Verification failed" });
    }
  });

  app.post("/api/stickers", async (req, res) => {
    try {
      const qrCode = `WP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const validData = insertVehicleStickerSchema.parse({
        ...req.body,
        qrCode,
      });
      const sticker = await storage.createVehicleSticker(validData);
      res.status(201).json(sticker);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create sticker" });
    }
  });

  app.patch("/api/stickers/:id", async (req, res) => {
    try {
      const sticker = await storage.updateVehicleSticker(req.params.id, req.body);
      if (!sticker) {
        return res.status(404).json({ error: "Sticker not found" });
      }
      res.json(sticker);
    } catch (error) {
      res.status(500).json({ error: "Failed to update sticker" });
    }
  });

  return httpServer;
}
