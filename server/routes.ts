import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCustomerSchema, insertVehicleSchema, insertJobSchema, insertInspectionSchema, insertInvoiceSchema, insertTechnicianSchema, insertInventorySchema, insertInventoryUsageSchema, insertVehicleStickerSchema, insertJobTimelineSchema, insertServiceReminderSchema, insertJobFollowupSchema, insertCertificateRequestSchema, insertExpectedInquirySchema, insertLoyaltyRewardSchema, insertFaqCategorySchema, insertFaqItemSchema, type CareTipsSubscription } from "@shared/schema";
import bcrypt from "bcrypt";
import { notificationService } from "./websocket";
import crypto from "crypto";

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
      
      notificationService.notifyCustomersOfAdminLogin(user.username, user.id);
      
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
      
      notificationService.notifyStaffOfCustomerLogin(customer.name, customer.id);
      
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
      
      // Auto-generate username from phone number (remove special chars)
      const phoneDigits = validData.phone.replace(/[^0-9]/g, '');
      const baseUsername = phoneDigits.slice(-8); // Last 8 digits
      let username = baseUsername;
      
      // Check if username exists and add suffix if needed
      let existingCustomer = await storage.getCustomerByUsername(username);
      let suffix = 1;
      while (existingCustomer) {
        username = `${baseUsername}${suffix}`;
        existingCustomer = await storage.getCustomerByUsername(username);
        suffix++;
      }
      
      // Generate random password (6 characters, easy to share)
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid confusing chars like 0/O, 1/I
      let plainPassword = '';
      for (let i = 0; i < 6; i++) {
        plainPassword += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      
      // Hash password for storage
      const hashedPassword = await bcrypt.hash(plainPassword, 10);
      
      validData.username = username;
      validData.password = hashedPassword;
      
      const customer = await storage.createCustomer(validData);
      
      // Return customer with plain-text password (shown only once to admin)
      res.status(201).json({
        ...customer,
        generatedCredentials: {
          username,
          password: plainPassword,
          message: "Share these credentials with the customer for portal access"
        }
      });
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
  app.get("/api/vehicles", async (req, res) => {
    try {
      const vehicles = await storage.getAllVehicles();
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

  app.get("/api/vehicles/customer/:customerId", async (req, res) => {
    try {
      const vehicles = await storage.getVehiclesByCustomer(req.params.customerId);
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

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

  app.get("/api/vehicles/:id/condition-comparison", async (req, res) => {
    try {
      const inspections = await storage.getInspectionsByVehicle(req.params.id);
      
      if (inspections.length === 0) {
        return res.json({
          currentVisit: null,
          lastVisit: null,
          hasHistory: false
        });
      }

      const beforeInspections = inspections.filter(i => 
        i.inspectionType === "Before Service" || i.inspectionType === "before"
      );
      const afterInspections = inspections.filter(i => 
        i.inspectionType === "After Service" || i.inspectionType === "after"
      );

      const currentInspection = beforeInspections[0] || inspections[0];
      const lastAfterInspection = afterInspections.length > 0 ? afterInspections[0] : null;
      
      let previousInspection = lastAfterInspection;
      if (!previousInspection && inspections.length > 1) {
        previousInspection = inspections[1];
      }

      res.json({
        currentInspection: {
          id: currentInspection.id,
          type: currentInspection.inspectionType,
          data: currentInspection.data,
          overallScore: currentInspection.overallScore,
          createdAt: currentInspection.createdAt
        },
        previousInspection: previousInspection ? {
          id: previousInspection.id,
          type: previousInspection.inspectionType,
          data: previousInspection.data,
          overallScore: previousInspection.overallScore,
          createdAt: previousInspection.createdAt
        } : null,
        hasHistory: !!previousInspection,
        totalInspections: inspections.length
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch condition comparison" });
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

  // Checkout job - mark vehicle as left the workshop
  app.post("/api/jobs/:id/checkout", async (req, res) => {
    try {
      const job = await storage.checkOutJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      
      // Add timeline entry for checkout
      await storage.createJobTimeline({
        jobId: job.id,
        status: 'Checked Out',
        title: 'Vehicle Checked Out',
        description: 'Vehicle has left the workshop',
        technicianId: job.technicianId,
      });
      
      // Track service for loyalty program
      if (job.customerId) {
        const loyaltyResult = await storage.incrementCustomerServices(
          job.customerId, 
          job.vehicleId || undefined
        );
        
        // If a new reward was earned, notify admin via WebSocket
        if (loyaltyResult.newReward) {
          const customer = await storage.getCustomer(job.customerId);
          notificationService.notifyAdminsOfNewReward(
            customer?.name || 'Customer',
            loyaltyResult.newReward.serviceNumber
          );
        }
      }
      
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to checkout job" });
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
      
      // Calculate discount amount based on type
      let discountAmount = 0;
      const { subtotal, taxAmount = 0, discountType = 'none', discountValue = 0 } = req.body;
      
      if (discountType === 'percentage' && discountValue > 0) {
        discountAmount = Math.round(subtotal * discountValue / 100);
      } else if (discountType === 'amount' && discountValue > 0) {
        discountAmount = Math.min(discountValue, subtotal); // Cap at subtotal to prevent negative
      }
      
      // Calculate final amount
      const finalAmount = subtotal + (taxAmount || 0) - discountAmount;
      
      const validData = insertInvoiceSchema.parse({
        ...req.body,
        invoiceNumber,
        discountAmount,
        amount: Math.max(0, finalAmount), // Ensure non-negative
      });
      const invoice = await storage.createInvoice(validData);
      res.status(201).json(invoice);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create invoice" });
    }
  });

  app.patch("/api/invoices/:id", async (req, res) => {
    try {
      // If discount-related fields are being updated, recalculate
      if (req.body.discountType !== undefined || req.body.discountValue !== undefined || req.body.subtotal !== undefined) {
        const existingInvoice = await storage.getInvoice(req.params.id);
        if (!existingInvoice) {
          return res.status(404).json({ error: "Invoice not found" });
        }
        
        const subtotal = req.body.subtotal ?? existingInvoice.subtotal;
        const taxAmount = req.body.taxAmount ?? existingInvoice.taxAmount ?? 0;
        const discountType = req.body.discountType ?? existingInvoice.discountType ?? 'none';
        const discountValue = req.body.discountValue ?? existingInvoice.discountValue ?? 0;
        
        let discountAmount = 0;
        if (discountType === 'percentage' && discountValue > 0) {
          discountAmount = Math.round(subtotal * discountValue / 100);
        } else if (discountType === 'amount' && discountValue > 0) {
          discountAmount = Math.min(discountValue, subtotal);
        }
        
        const finalAmount = subtotal + taxAmount - discountAmount;
        
        req.body.discountAmount = discountAmount;
        req.body.amount = Math.max(0, finalAmount);
      }
      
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

  // Service Reminders Routes
  app.get("/api/reminders", async (req, res) => {
    try {
      const reminders = await storage.getAllServiceReminders();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reminders" });
    }
  });

  app.get("/api/reminders/pending", async (req, res) => {
    try {
      const reminders = await storage.getPendingReminders();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending reminders" });
    }
  });

  app.get("/api/reminders/customer/:customerId", async (req, res) => {
    try {
      const reminders = await storage.getServiceRemindersByCustomer(req.params.customerId);
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customer reminders" });
    }
  });

  app.get("/api/reminders/vehicle/:vehicleId", async (req, res) => {
    try {
      const reminders = await storage.getServiceRemindersByVehicle(req.params.vehicleId);
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle reminders" });
    }
  });

  app.post("/api/reminders", async (req, res) => {
    try {
      const validData = insertServiceReminderSchema.parse(req.body);
      const reminder = await storage.createServiceReminder(validData);
      res.status(201).json(reminder);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create reminder" });
    }
  });

  app.post("/api/reminders/generate/:vehicleId", async (req, res) => {
    try {
      const vehicle = await storage.getVehicle(req.params.vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      const jobs = await storage.getJobsByVehicle(vehicle.id);
      const inspections = await storage.getInspectionsByVehicle(vehicle.id);
      const completedJobs = jobs.filter(j => j.status === "Job Done");
      
      const now = new Date();
      const vehicleAge = now.getFullYear() - vehicle.year;
      const currentMileage = vehicle.mileage || 0;

      const calculateAverageMilesPerDay = () => {
        if (completedJobs.length < 2) return 30;
        
        const sortedJobs = completedJobs.sort((a, b) => 
          new Date(a.completionDate || a.checkInDate).getTime() - 
          new Date(b.completionDate || b.checkInDate).getTime()
        );
        
        const firstJob = sortedJobs[0];
        const lastJob = sortedJobs[sortedJobs.length - 1];
        const daysBetween = Math.max(1, Math.floor(
          (new Date(lastJob.completionDate || lastJob.checkInDate).getTime() - 
           new Date(firstJob.completionDate || firstJob.checkInDate).getTime()) / 
          (1000 * 60 * 60 * 24)
        ));
        
        return Math.max(10, Math.min(100, currentMileage / (vehicleAge * 365 || 365)));
      };

      const milesPerDay = calculateAverageMilesPerDay();

      const getInspectionInsights = () => {
        const insights: { brakeWear: boolean; tireWear: boolean; fluidLow: boolean } = {
          brakeWear: false,
          tireWear: false,
          fluidLow: false
        };
        
        if (inspections.length > 0) {
          const latestInspection = inspections[0];
          const data = latestInspection.inspectionData as any;
          if (data?.brakes) {
            const brakeItems = Object.values(data.brakes);
            insights.brakeWear = brakeItems.some((item: any) => 
              item?.condition === 'Poor' || item?.condition === 'Fair'
            );
          }
          if (data?.tires) {
            const tireItems = Object.values(data.tires);
            insights.tireWear = tireItems.some((item: any) => 
              item?.condition === 'Poor' || item?.condition === 'Fair'
            );
          }
          if (data?.fluids) {
            const fluidItems = Object.values(data.fluids);
            insights.fluidLow = fluidItems.some((item: any) => 
              item?.level === 'Low' || item?.condition === 'Poor'
            );
          }
        }
        return insights;
      };

      const inspectionInsights = getInspectionInsights();

      const serviceTypes = [
        { type: "Oil Change", intervalDays: 90, intervalMileage: 5000, basePriority: "High" },
        { type: "Tire Rotation", intervalDays: 180, intervalMileage: 10000, basePriority: "Normal" },
        { type: "Brake Inspection", intervalDays: 365, intervalMileage: 20000, basePriority: "High" },
        { type: "Air Filter", intervalDays: 365, intervalMileage: 15000, basePriority: "Normal" },
        { type: "Transmission Fluid", intervalDays: 730, intervalMileage: 50000, basePriority: "Normal" },
        { type: "Coolant Flush", intervalDays: 730, intervalMileage: 50000, basePriority: "Normal" },
        { type: "Spark Plugs", intervalDays: 1095, intervalMileage: 30000, basePriority: "Normal" },
        { type: "Timing Belt", intervalDays: 1825, intervalMileage: 60000, basePriority: "High" },
      ];

      if (vehicle.isHybrid) {
        serviceTypes.push(
          { type: "Battery Health Check", intervalDays: 180, intervalMileage: 15000, basePriority: "High" },
          { type: "EV System Diagnostic", intervalDays: 365, intervalMileage: 30000, basePriority: "Normal" },
          { type: "Regenerative Brake System", intervalDays: 365, intervalMileage: 25000, basePriority: "Normal" }
        );
      }

      const reminders = [];

      for (const service of serviceTypes) {
        let scheduledDate = new Date();
        let priority = service.basePriority;
        const aiReasons: string[] = [];

        const relatedJob = completedJobs.find(job => 
          job.serviceType?.toLowerCase().includes(service.type.toLowerCase()) ||
          service.type.toLowerCase().includes(job.serviceType?.toLowerCase() || '')
        );

        let daysUntilDue = service.intervalDays;
        let isOverdue = false;

        if (relatedJob) {
          const lastServiceDate = new Date(relatedJob.completionDate || relatedJob.checkInDate);
          const daysSinceService = Math.floor((now.getTime() - lastServiceDate.getTime()) / (1000 * 60 * 60 * 24));
          daysUntilDue = service.intervalDays - daysSinceService;
          
          if (daysUntilDue <= 0) {
            isOverdue = true;
            scheduledDate.setDate(scheduledDate.getDate() + 7);
            priority = "High";
            aiReasons.push(`Overdue by ${Math.abs(daysUntilDue)} days based on last ${service.type} on ${lastServiceDate.toLocaleDateString()}`);
          } else {
            scheduledDate.setDate(scheduledDate.getDate() + daysUntilDue);
            aiReasons.push(`Last ${service.type} completed ${daysSinceService} days ago`);
          }
        } else {
          scheduledDate.setDate(scheduledDate.getDate() + Math.min(service.intervalDays, 30));
          aiReasons.push("No previous service record found - scheduling initial inspection");
        }

        if (vehicleAge > 10) {
          const reduction = Math.floor(service.intervalDays * 0.3);
          scheduledDate.setDate(scheduledDate.getDate() - reduction);
          priority = "High";
          aiReasons.push(`Vehicle is ${vehicleAge} years old - 30% shorter interval recommended`);
        } else if (vehicleAge > 5) {
          const reduction = Math.floor(service.intervalDays * 0.15);
          scheduledDate.setDate(scheduledDate.getDate() - reduction);
          aiReasons.push(`Vehicle is ${vehicleAge} years old - 15% shorter interval applied`);
        }

        if (currentMileage > 150000) {
          priority = "High";
          aiReasons.push("Very high mileage (150k+) - prioritized maintenance required");
        } else if (currentMileage > 100000) {
          aiReasons.push("High mileage vehicle (100k+) - increased attention recommended");
        }

        if (service.type.includes("Brake") && inspectionInsights.brakeWear) {
          priority = "High";
          scheduledDate = new Date();
          scheduledDate.setDate(scheduledDate.getDate() + 14);
          aiReasons.push("Recent inspection showed brake wear - urgent attention needed");
        }
        if (service.type.includes("Tire") && inspectionInsights.tireWear) {
          priority = "High";
          scheduledDate = new Date();
          scheduledDate.setDate(scheduledDate.getDate() + 14);
          aiReasons.push("Recent inspection showed tire wear - attention needed");
        }
        if ((service.type.includes("Fluid") || service.type.includes("Oil") || service.type.includes("Coolant")) && inspectionInsights.fluidLow) {
          priority = "High";
          aiReasons.push("Recent inspection showed low fluid levels");
        }

        const daysUntilScheduled = Math.max(0, Math.floor((scheduledDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
        const estimatedMileage = currentMileage + Math.floor(daysUntilScheduled * milesPerDay);

        const reminder = await storage.createServiceReminder({
          vehicleId: vehicle.id,
          customerId: vehicle.customerId,
          serviceType: service.type,
          title: `${service.type} ${isOverdue ? "(Overdue)" : "Due"}`,
          description: `Scheduled ${service.type.toLowerCase()} for ${vehicle.year} ${vehicle.make} ${vehicle.model} (${vehicle.plate})`,
          priority,
          scheduledDate,
          estimatedMileage: estimatedMileage > 0 ? estimatedMileage : null,
          intervalDays: service.intervalDays,
          intervalMileage: service.intervalMileage,
          aiReason: aiReasons.join(" | "),
          status: "Pending",
        });

        reminders.push(reminder);
      }

      res.status(201).json(reminders);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate reminders" });
    }
  });

  app.patch("/api/reminders/:id", async (req, res) => {
    try {
      const reminder = await storage.updateServiceReminder(req.params.id, req.body);
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(500).json({ error: "Failed to update reminder" });
    }
  });

  app.delete("/api/reminders/:id", async (req, res) => {
    try {
      await storage.deleteServiceReminder(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete reminder" });
    }
  });

  // WhatsApp reminder routes
  app.get("/api/reminders/whatsapp/pending", async (req, res) => {
    try {
      const reminders = await storage.getRemindersNeedingWhatsApp();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending WhatsApp reminders" });
    }
  });

  app.post("/api/reminders/:id/whatsapp/send", async (req, res) => {
    try {
      const reminder = await storage.getServiceReminder(req.params.id);
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }

      const customer = await storage.getCustomer(reminder.customerId);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }

      if (!customer.phone) {
        return res.status(400).json({ error: "Customer has no phone number" });
      }

      const vehicle = await storage.getVehicle(reminder.vehicleId);
      
      // Generate WhatsApp message
      const vehicleInfo = vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model} (${vehicle.plate})` : "your vehicle";
      const message = `Hi ${customer.name}! This is a reminder from Newtech Autos. ${reminder.title} for ${vehicleInfo}. ${reminder.description || ''} Please contact us to schedule your service. Thank you!`;
      
      // Format phone number for WhatsApp (remove spaces, add country code if needed)
      let phone = customer.phone.replace(/\s+/g, "").replace(/-/g, "");
      if (!phone.startsWith("+")) {
        phone = "+91" + phone; // Default to India country code
      }
      
      // Generate wa.me link
      const whatsappLink = `https://wa.me/${phone.replace("+", "")}?text=${encodeURIComponent(message)}`;

      // Update reminder with WhatsApp tracking
      const updatedReminder = await storage.updateServiceReminder(reminder.id, {
        whatsappStatus: "Sent",
        whatsappSentAt: new Date(),
        whatsappMessage: message,
        whatsappAttempts: (reminder.whatsappAttempts || 0) + 1,
        sentAt: new Date()
      });

      res.json({
        success: true,
        whatsappLink,
        message,
        reminder: updatedReminder
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to send WhatsApp reminder" });
    }
  });

  app.post("/api/reminders/:id/whatsapp/mark-sent", async (req, res) => {
    try {
      const reminder = await storage.updateServiceReminder(req.params.id, {
        whatsappStatus: "Sent",
        whatsappSentAt: new Date(),
        whatsappAttempts: (req.body.attempts || 0) + 1,
        sentAt: new Date()
      });
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(500).json({ error: "Failed to update reminder status" });
    }
  });

  // Job Followups Routes
  app.get("/api/followups", async (req, res) => {
    try {
      const followups = await storage.getOpenFollowups();
      res.json(followups);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch followups" });
    }
  });

  app.get("/api/followups/job/:jobId", async (req, res) => {
    try {
      const followups = await storage.getJobFollowupsByJob(req.params.jobId);
      res.json(followups);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch job followups" });
    }
  });

  app.get("/api/followups/vehicle/:vehicleId", async (req, res) => {
    try {
      const followups = await storage.getJobFollowupsByVehicle(req.params.vehicleId);
      res.json(followups);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle followups" });
    }
  });

  app.get("/api/followups/customer/:customerId", async (req, res) => {
    try {
      const followups = await storage.getJobFollowupsByCustomer(req.params.customerId);
      res.json(followups);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customer followups" });
    }
  });

  app.get("/api/followups/due", async (req, res) => {
    try {
      const followups = await storage.getFollowupsDueForReminder();
      res.json(followups);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch due followups" });
    }
  });

  app.post("/api/followups", async (req, res) => {
    try {
      const validData = insertJobFollowupSchema.parse(req.body);
      const followup = await storage.createJobFollowup(validData);
      res.status(201).json(followup);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create followup" });
    }
  });

  app.patch("/api/followups/:id", async (req, res) => {
    try {
      const followup = await storage.updateJobFollowup(req.params.id, req.body);
      if (!followup) {
        return res.status(404).json({ error: "Followup not found" });
      }
      res.json(followup);
    } catch (error) {
      res.status(500).json({ error: "Failed to update followup" });
    }
  });

  app.delete("/api/followups/:id", async (req, res) => {
    try {
      await storage.deleteJobFollowup(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete followup" });
    }
  });

  app.post("/api/followups/:id/complete", async (req, res) => {
    try {
      const followup = await storage.updateJobFollowup(req.params.id, {
        status: "Completed",
        completedAt: new Date()
      });
      if (!followup) {
        return res.status(404).json({ error: "Followup not found" });
      }
      res.json(followup);
    } catch (error) {
      res.status(500).json({ error: "Failed to complete followup" });
    }
  });

  // Generate reminders from followups
  app.post("/api/followups/generate-reminders", async (req, res) => {
    try {
      const reminders = await storage.generateRemindersFromFollowups();
      res.status(201).json({
        success: true,
        count: reminders.length,
        reminders
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate reminders from followups" });
    }
  });

  // Certificate Request Routes
  app.get("/api/certificate-requests", async (req, res) => {
    try {
      const requests = await storage.getAllCertificateRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch certificate requests" });
    }
  });

  app.get("/api/certificate-requests/customer/:customerId", async (req, res) => {
    try {
      const requests = await storage.getCertificateRequestsByCustomer(req.params.customerId);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch certificate requests" });
    }
  });

  app.post("/api/certificate-requests", async (req, res) => {
    try {
      const parsed = insertCertificateRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const request = await storage.createCertificateRequest(parsed.data);
      res.status(201).json(request);
    } catch (error) {
      res.status(500).json({ error: "Failed to create certificate request" });
    }
  });

  app.patch("/api/certificate-requests/:id", async (req, res) => {
    try {
      const request = await storage.updateCertificateRequest(req.params.id, req.body);
      if (!request) {
        return res.status(404).json({ error: "Certificate request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ error: "Failed to update certificate request" });
    }
  });

  // Expected Customer Inquiries Routes
  app.get("/api/inquiries", async (req, res) => {
    try {
      const inquiries = await storage.getAllExpectedInquiries();
      res.json(inquiries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inquiries" });
    }
  });

  app.get("/api/inquiries/pending", async (req, res) => {
    try {
      const inquiries = await storage.getPendingInquiries();
      res.json(inquiries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending inquiries" });
    }
  });

  app.get("/api/inquiries/needing-reminder", async (req, res) => {
    try {
      const inquiries = await storage.getInquiriesNeedingReminder();
      res.json(inquiries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inquiries needing reminder" });
    }
  });

  app.get("/api/inquiries/:id", async (req, res) => {
    try {
      const inquiry = await storage.getExpectedInquiry(req.params.id);
      if (!inquiry) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      res.json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inquiry" });
    }
  });

  app.post("/api/inquiries", async (req, res) => {
    try {
      const parsed = insertExpectedInquirySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const inquiry = await storage.createExpectedInquiry(parsed.data);
      res.status(201).json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to create inquiry" });
    }
  });

  app.patch("/api/inquiries/:id", async (req, res) => {
    try {
      const inquiry = await storage.updateExpectedInquiry(req.params.id, req.body);
      if (!inquiry) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      res.json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to update inquiry" });
    }
  });

  app.post("/api/inquiries/:id/visited", async (req, res) => {
    try {
      const inquiry = await storage.markInquiryVisited(req.params.id);
      if (!inquiry) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      res.json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to mark inquiry as visited" });
    }
  });

  app.post("/api/inquiries/:id/disable", async (req, res) => {
    try {
      const inquiry = await storage.disableInquiryReminders(req.params.id);
      if (!inquiry) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      res.json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to disable inquiry reminders" });
    }
  });

  app.post("/api/inquiries/:id/send-reminder", async (req, res) => {
    try {
      // This would integrate with WhatsApp API to send the reminder
      // For now, we just increment the reminder count
      const inquiry = await storage.incrementInquiryReminder(req.params.id);
      if (!inquiry) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      res.json({
        success: true,
        inquiry,
        message: `Reminder ${inquiry.reminderCount} of ${inquiry.maxReminders} sent to ${inquiry.phone}`
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to send reminder" });
    }
  });

  app.delete("/api/inquiries/:id", async (req, res) => {
    try {
      await storage.deleteExpectedInquiry(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete inquiry" });
    }
  });

  // Loyalty Rewards Routes
  app.get("/api/loyalty/rewards", async (req, res) => {
    try {
      const rewards = await storage.getAllLoyaltyRewards();
      // Enrich with customer data
      const enrichedRewards = await Promise.all(rewards.map(async (reward) => {
        const customer = await storage.getCustomer(reward.customerId);
        const vehicle = reward.vehicleId ? await storage.getVehicle(reward.vehicleId) : null;
        return {
          ...reward,
          customer: customer ? { id: customer.id, name: customer.name, phone: customer.phone } : null,
          vehicle: vehicle ? { id: vehicle.id, make: vehicle.make, model: vehicle.model, plate: vehicle.plate } : null
        };
      }));
      res.json(enrichedRewards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rewards" });
    }
  });

  app.get("/api/loyalty/rewards/pending", async (req, res) => {
    try {
      const rewards = await storage.getPendingLoyaltyRewards();
      const enrichedRewards = await Promise.all(rewards.map(async (reward) => {
        const customer = await storage.getCustomer(reward.customerId);
        const vehicle = reward.vehicleId ? await storage.getVehicle(reward.vehicleId) : null;
        return {
          ...reward,
          customer: customer ? { id: customer.id, name: customer.name, phone: customer.phone } : null,
          vehicle: vehicle ? { id: vehicle.id, make: vehicle.make, model: vehicle.model, plate: vehicle.plate } : null
        };
      }));
      res.json(enrichedRewards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending rewards" });
    }
  });

  app.get("/api/loyalty/customer/:customerId", async (req, res) => {
    try {
      const rewards = await storage.getLoyaltyRewardsByCustomer(req.params.customerId);
      const stats = await storage.getCustomerServiceStats(req.params.customerId);
      res.json({ rewards, stats });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customer loyalty data" });
    }
  });

  app.get("/api/loyalty/customer/:customerId/unredeemed", async (req, res) => {
    try {
      const rewards = await storage.getUnredeemedRewardsByCustomer(req.params.customerId);
      res.json(rewards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch unredeemed rewards" });
    }
  });

  app.get("/api/loyalty/stats", async (req, res) => {
    try {
      const allStats = await storage.getAllCustomerServiceStats();
      const enrichedStats = await Promise.all(allStats.map(async (stats) => {
        const customer = await storage.getCustomer(stats.customerId);
        return {
          ...stats,
          customer: customer ? { id: customer.id, name: customer.name, phone: customer.phone } : null
        };
      }));
      res.json(enrichedStats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch loyalty stats" });
    }
  });

  app.post("/api/loyalty/rewards/:id/notify", async (req, res) => {
    try {
      const reward = await storage.getLoyaltyReward(req.params.id);
      if (!reward) {
        return res.status(404).json({ error: "Reward not found" });
      }
      
      const customer = await storage.getCustomer(reward.customerId);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }

      // Generate WhatsApp message
      const message = `Congratulations ${customer.name}! You've earned a FREE General Service at Newtech Autos as a reward for your ${reward.serviceNumber}th service with us! Visit us to redeem your complimentary service. Thank you for your loyalty!`;
      
      // Update reward status
      const updatedReward = await storage.updateLoyaltyReward(req.params.id, {
        status: 'Notified',
        whatsappStatus: 'Sent',
        whatsappSentAt: new Date(),
        whatsappMessage: message,
        adminNotified: true,
        adminNotifiedAt: new Date()
      });

      // Generate WhatsApp URL for easy sending
      const whatsappUrl = `https://wa.me/${customer.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

      res.json({
        success: true,
        reward: updatedReward,
        whatsappUrl,
        message
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to send notification" });
    }
  });

  app.post("/api/loyalty/rewards/:id/redeem", async (req, res) => {
    try {
      const { jobId } = req.body;
      if (!jobId) {
        return res.status(400).json({ error: "Job ID required for redemption" });
      }
      
      const reward = await storage.redeemLoyaltyReward(req.params.id, jobId);
      if (!reward) {
        return res.status(404).json({ error: "Reward not found" });
      }
      
      res.json({ success: true, reward });
    } catch (error) {
      res.status(500).json({ error: "Failed to redeem reward" });
    }
  });

  // Track completed services and auto-generate rewards
  app.post("/api/loyalty/track-service", async (req, res) => {
    try {
      const { customerId, vehicleId, jobId } = req.body;
      if (!customerId) {
        return res.status(400).json({ error: "Customer ID required" });
      }

      const result = await storage.incrementCustomerServices(customerId, vehicleId);
      
      // If a new reward was earned, notify admin via WebSocket
      if (result.newReward) {
        const customer = await storage.getCustomer(customerId);
        notificationService.notifyAdminsOfNewReward(
          customer?.name || 'Customer',
          result.newReward.serviceNumber
        );
      }

      res.json({
        success: true,
        stats: result.stats,
        newReward: result.newReward,
        nextRewardAt: Math.ceil(result.stats.totalServices / 10) * 10
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to track service" });
    }
  });

  // ==================== Care Tips Routes ====================
  
  // Import care tips service
  const careTipsService = await import("./care-tips-service");
  
  // Get all care tips subscriptions
  app.get("/api/care-tips/subscriptions", async (req, res) => {
    try {
      const subscriptions = await storage.getAllCareTipsSubscriptions();
      
      // Enrich with customer data
      const enriched = await Promise.all(subscriptions.map(async (sub) => {
        const customer = await storage.getCustomer(sub.customerId);
        return { ...sub, customer };
      }));
      
      res.json(enriched);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subscriptions" });
    }
  });

  // Get active subscriptions
  app.get("/api/care-tips/subscriptions/active", async (req, res) => {
    try {
      const subscriptions = await storage.getActiveCareTipsSubscriptions();
      
      const enriched = await Promise.all(subscriptions.map(async (sub) => {
        const customer = await storage.getCustomer(sub.customerId);
        return { ...sub, customer };
      }));
      
      res.json(enriched);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active subscriptions" });
    }
  });

  // Get subscriptions due for tips
  app.get("/api/care-tips/subscriptions/due", async (req, res) => {
    try {
      const subscriptions = await storage.getSubscriptionsDueForTips();
      
      const enriched = await Promise.all(subscriptions.map(async (sub) => {
        const customer = await storage.getCustomer(sub.customerId);
        const vehicles = await storage.getVehiclesByCustomer(sub.customerId);
        return { ...sub, customer, vehicles };
      }));
      
      res.json(enriched);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch due subscriptions" });
    }
  });

  // Get subscription for a customer
  app.get("/api/care-tips/customer/:customerId", async (req, res) => {
    try {
      const subscription = await storage.getCareTipsSubscription(req.params.customerId);
      const logs = await storage.getCareTipsLogByCustomer(req.params.customerId);
      res.json({ subscription, logs });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customer subscription" });
    }
  });

  // Subscribe customer
  app.post("/api/care-tips/subscribe", async (req, res) => {
    try {
      const { customerId, city } = req.body;
      if (!customerId) {
        return res.status(400).json({ error: "Customer ID required" });
      }
      
      const subscription = await storage.subscribeCustomer(customerId, city);
      const customer = await storage.getCustomer(customerId);
      
      // Generate welcome message URL
      const message = careTipsService.getSubscribeMessage("en");
      const whatsappUrl = careTipsService.generateWhatsAppUrl(customer?.phone || "", message);
      
      res.json({ success: true, subscription, whatsappUrl });
    } catch (error) {
      res.status(500).json({ error: "Failed to subscribe customer" });
    }
  });

  // Unsubscribe customer
  app.post("/api/care-tips/unsubscribe", async (req, res) => {
    try {
      const { customerId } = req.body;
      if (!customerId) {
        return res.status(400).json({ error: "Customer ID required" });
      }
      
      const subscription = await storage.unsubscribeCustomer(customerId);
      res.json({ success: true, subscription });
    } catch (error) {
      res.status(500).json({ error: "Failed to unsubscribe customer" });
    }
  });

  // Update subscription preferences
  app.patch("/api/care-tips/subscription/:customerId", async (req, res) => {
    try {
      const subscription = await storage.updateCareTipsSubscription(req.params.customerId, req.body);
      if (!subscription) {
        return res.status(404).json({ error: "Subscription not found" });
      }
      res.json(subscription);
    } catch (error) {
      res.status(500).json({ error: "Failed to update subscription" });
    }
  });

  // Generate and send tips for a customer
  app.post("/api/care-tips/generate/:customerId", async (req, res) => {
    try {
      const { language = "en" } = req.body;
      const customerId = req.params.customerId;
      
      const customer = await storage.getCustomer(customerId);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      
      const subscription = await storage.getCareTipsSubscription(customerId);
      const city = subscription?.city || "Karachi";
      
      // Fetch weather and air quality data
      const weather = await careTipsService.fetchWeatherData(city);
      const airQuality = await careTipsService.fetchAirQualityData(city);
      
      // Get customer's vehicles
      const vehicles = await storage.getVehiclesByCustomer(customerId);
      const primaryVehicle = vehicles[0];
      const isHybrid = primaryVehicle?.isHybrid || false;
      
      // Get latest job for service history
      const jobs = await storage.getJobsByCustomer(customerId);
      const lastJob = jobs[0];
      const lastServiceMileage = primaryVehicle?.mileage;
      
      // Select appropriate tips
      const tips = careTipsService.selectTipsForConditions(
        weather,
        airQuality,
        isHybrid,
        lastServiceMileage,
        primaryVehicle?.mileage
      );
      
      // Format the message
      const vehicleName = primaryVehicle 
        ? `${primaryVehicle.make} ${primaryVehicle.model}` 
        : "your vehicle";
      
      const message = careTipsService.formatCareTipsMessage(
        tips,
        customer.name,
        vehicleName,
        weather,
        airQuality,
        language as "en" | "ur"
      );
      
      // Generate WhatsApp URL
      const whatsappUrl = careTipsService.generateWhatsAppUrl(customer.phone, message);
      
      // Log the tip
      await storage.logCareTipSent({
        customerId,
        vehicleId: primaryVehicle?.id,
        tipType: tips[0]?.type || "general",
        tipContent: message,
        weatherCondition: weather ? careTipsService.getWeatherCondition(weather.temperature, weather.condition) : null,
        temperature: weather?.temperature,
        airQualityIndex: airQuality?.aqi,
        whatsappStatus: "Pending"
      });
      
      res.json({
        success: true,
        message,
        whatsappUrl,
        tips,
        weather,
        airQuality
      });
    } catch (error) {
      console.error("Error generating tips:", error);
      res.status(500).json({ error: "Failed to generate tips" });
    }
  });

  // Mark tip as sent via WhatsApp
  app.post("/api/care-tips/log/:logId/sent", async (req, res) => {
    try {
      // Update the log entry (would need to add update method)
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update log" });
    }
  });

  // Get care tips stats
  app.get("/api/care-tips/stats", async (req, res) => {
    try {
      const allSubscriptions = await storage.getAllCareTipsSubscriptions();
      const activeSubscriptions = await storage.getActiveCareTipsSubscriptions();
      const tipsSentToday = await storage.getTotalTipsSentToday();
      
      res.json({
        totalSubscriptions: allSubscriptions.length,
        activeSubscriptions: activeSubscriptions.length,
        tipsSentToday
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Bulk send care tips to multiple subscribers
  app.post("/api/care-tips/bulk-send", async (req, res) => {
    try {
      const { subscriberIds, sendToAll, language = "en", manualMessage } = req.body;
      
      let targetSubscribers: CareTipsSubscription[] = [];
      
      if (sendToAll) {
        targetSubscribers = await storage.getActiveCareTipsSubscriptions();
      } else if (subscriberIds && subscriberIds.length > 0) {
        const allSubs = await storage.getAllCareTipsSubscriptions();
        targetSubscribers = allSubs.filter(sub => 
          subscriberIds.includes(sub.id) && sub.isSubscribed
        );
      }
      
      if (targetSubscribers.length === 0) {
        return res.status(400).json({ error: "No valid subscribers selected" });
      }
      
      const results: Array<{
        customerId: string;
        customerName: string;
        phone: string;
        whatsappUrl: string;
        success: boolean;
      }> = [];
      
      for (const sub of targetSubscribers) {
        try {
          const customer = await storage.getCustomer(sub.customerId);
          if (!customer) continue;
          
          const vehicles = await storage.getVehiclesByCustomer(sub.customerId);
          const primaryVehicle = vehicles[0];
          
          let message: string;
          let tips: any[] = [];
          
          if (manualMessage) {
            const greeting = language === "ur" 
              ? `السلام علیکم ${customer.name} صاحب! 🚗`
              : `Hello ${customer.name}! 🚗`;
            
            const footer = language === "ur"
              ? `\n\n---\n\n🏪 *NEWTECH AUTOS*\n📞 +92 314 2042309\n\nیہ پیغامات بند کرنے کے لیے "UNSUBSCRIBE" ٹائپ کریں`
              : `\n\n---\n\n🏪 *NEWTECH AUTOS*\n📞 +92 314 2042309\n\nType "UNSUBSCRIBE" to stop receiving these tips`;
            
            message = greeting + "\n\n" + manualMessage + footer;
          } else {
            const weather = await careTipsService.fetchWeatherData(sub.city || "Karachi");
            const airQuality = await careTipsService.fetchAirQualityData(sub.city || "Karachi", weather);
            
            tips = careTipsService.selectTipsForConditions(
              weather,
              airQuality,
              primaryVehicle?.isHybrid || false
            );
            
            message = careTipsService.formatCareTipsMessage(
              tips,
              customer.name,
              primaryVehicle ? `${primaryVehicle.make} ${primaryVehicle.model}` : "your vehicle",
              weather,
              airQuality,
              language as "en" | "ur"
            );
          }
          
          const whatsappUrl = careTipsService.generateWhatsAppUrl(customer.phone, message);
          
          await storage.createCareTipsLog({
            subscriptionId: sub.id,
            customerId: sub.customerId,
            tipsContent: message,
            tipsType: manualMessage ? "manual" : "auto",
            language,
            weatherCondition: null,
            airQualityIndex: null,
            whatsappStatus: "Pending"
          });
          
          await storage.updateCareTipsSubscription(sub.customerId, {
            lastTipSentAt: new Date(),
            totalTipsSent: (sub.totalTipsSent || 0) + 1
          });
          
          results.push({
            customerId: customer.id,
            customerName: customer.name,
            phone: customer.phone,
            whatsappUrl,
            success: true
          });
        } catch (err) {
          console.error(`Error sending to ${sub.customerId}:`, err);
        }
      }
      
      res.json({
        success: true,
        totalSent: results.length,
        totalRequested: targetSubscribers.length,
        results
      });
    } catch (error) {
      console.error("Bulk send error:", error);
      res.status(500).json({ error: "Failed to send bulk tips" });
    }
  });

  // ============================================
  // Customer QR Profile Routes
  // ============================================

  // Get QR profile for a customer (admin)
  app.get("/api/customers/:id/qr-profile", async (req, res) => {
    try {
      if (!req.session?.userId && !req.session?.customerId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const customerId = req.params.id;
      
      // If customer, can only access their own
      if (req.session?.customerId && req.session.customerId !== customerId) {
        return res.status(403).json({ error: "Access denied" });
      }

      let profile = await storage.getCustomerQrProfile(customerId);
      
      // Auto-create profile if doesn't exist
      if (!profile) {
        const publicId = await storage.getNextPublicId();
        const qrToken = crypto.randomUUID().replace(/-/g, '');
        
        profile = await storage.createCustomerQrProfile({
          customerId,
          publicId,
          qrToken,
          isActive: true,
          publicAccessEnabled: true
        });
      }

      res.json(profile);
    } catch (error) {
      console.error("Get QR profile error:", error);
      res.status(500).json({ error: "Failed to get QR profile" });
    }
  });

  // Update QR profile settings
  app.patch("/api/customers/:id/qr-profile", async (req, res) => {
    try {
      if (!req.session?.userId && !req.session?.customerId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const customerId = req.params.id;
      
      // If customer, can only update their own
      if (req.session?.customerId && req.session.customerId !== customerId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const { publicAccessEnabled, isActive } = req.body;
      
      const profile = await storage.updateCustomerQrProfile(customerId, {
        publicAccessEnabled,
        isActive
      });

      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to update QR profile" });
    }
  });

  // Regenerate QR token (invalidates old QR codes)
  app.post("/api/customers/:id/qr-profile/regenerate", async (req, res) => {
    try {
      if (!req.session?.userId && !req.session?.customerId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const customerId = req.params.id;
      
      if (req.session?.customerId && req.session.customerId !== customerId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const profile = await storage.regenerateQrToken(customerId);
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to regenerate QR token" });
    }
  });

  // QR Token Validation (for admin check-in) - returns full customer and vehicle data
  app.get("/api/qr/validate/:token", async (req, res) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ error: "Admin authentication required" });
      }

      const { token } = req.params;
      const profile = await storage.getCustomerQrProfileByToken(token);
      
      if (!profile || !profile.isActive) {
        return res.status(404).json({ error: "Invalid or inactive QR code" });
      }

      const customer = await storage.getCustomer(profile.customerId);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }

      const vehicles = await storage.getVehiclesByCustomer(customer.id);
      
      // Increment scan count
      await storage.incrementQrScans(customer.id);

      res.json({
        customer,
        vehicles,
        profile: {
          id: profile.id,
          publicId: profile.publicId,
          isActive: profile.isActive,
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to validate QR token" });
    }
  });

  // ============================================
  // Public Vehicle Verification Routes (No Auth Required)
  // ============================================

  // Get public vehicle data via QR token
  app.get("/api/public/verify/:qrToken", async (req, res) => {
    try {
      const { qrToken } = req.params;
      const { vehicleId } = req.query;

      const data = await storage.getPublicVehicleData(qrToken, vehicleId as string);
      
      if (!data) {
        return res.status(404).json({ error: "Invalid or expired QR code" });
      }

      res.json(data);
    } catch (error) {
      console.error("Public verify error:", error);
      res.status(500).json({ error: "Verification failed" });
    }
  });

  // Get public inspection report
  app.get("/api/public/verify/:qrToken/inspection/:vehicleId", async (req, res) => {
    try {
      const { qrToken, vehicleId } = req.params;

      // Verify QR token is valid
      const profile = await storage.getCustomerQrProfileByToken(qrToken);
      if (!profile || !profile.publicAccessEnabled) {
        return res.status(404).json({ error: "Invalid or expired QR code" });
      }

      // Verify vehicle belongs to this customer
      const vehicles = await storage.getVehiclesByCustomer(profile.customerId);
      const vehicle = vehicles.find(v => v.id === vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      // Get latest inspection
      const inspections = await storage.getInspectionsByVehicle(vehicleId);
      const latestInspection = inspections[0];

      if (!latestInspection) {
        return res.status(404).json({ error: "No inspection reports available" });
      }

      // Return limited inspection data (no internal notes)
      res.json({
        id: latestInspection.id,
        type: latestInspection.type,
        date: latestInspection.createdAt,
        data: latestInspection.data,
        vehicle: {
          make: vehicle.make,
          model: vehicle.model,
          year: vehicle.year,
          plate: vehicle.plate
        }
      });
    } catch (error) {
      console.error("Public inspection error:", error);
      res.status(500).json({ error: "Failed to get inspection" });
    }
  });

  // Submit certificate validation request from public QR scan
  app.post("/api/public/verify/:qrToken/request-certificate", async (req, res) => {
    try {
      const { qrToken } = req.params;
      const { vehicleId, requesterName, requesterPhone, requesterEmail, purpose } = req.body;

      // Verify QR token
      const profile = await storage.getCustomerQrProfileByToken(qrToken);
      if (!profile || !profile.publicAccessEnabled) {
        return res.status(404).json({ error: "Invalid or expired QR code" });
      }

      // Verify vehicle belongs to customer
      const vehicles = await storage.getVehiclesByCustomer(profile.customerId);
      const vehicle = vehicles.find(v => v.id === vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      // Create access request
      const request = await storage.createVehicleAccessRequest({
        vehicleId,
        customerId: profile.customerId,
        qrProfileId: profile.id,
        requestType: 'certificate',
        requesterName,
        requesterPhone,
        requesterEmail,
        purpose,
        status: 'Pending',
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({ 
        success: true, 
        requestId: request.id,
        message: "Certificate request submitted. The workshop will review and contact you soon."
      });
    } catch (error) {
      console.error("Certificate request error:", error);
      res.status(500).json({ error: "Failed to submit request" });
    }
  });

  // ============================================
  // Vehicle Access Requests Management (Admin)
  // ============================================

  // Get all access requests
  app.get("/api/vehicle-access-requests", async (req, res) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ error: "Admin access required" });
      }

      const requests = await storage.getAllVehicleAccessRequests();
      
      // Enrich with customer and vehicle data
      const enriched = await Promise.all(requests.map(async (r) => {
        const customer = await storage.getCustomer(r.customerId);
        const vehicle = await storage.getVehicle(r.vehicleId);
        return { ...r, customer, vehicle };
      }));

      res.json(enriched);
    } catch (error) {
      res.status(500).json({ error: "Failed to get access requests" });
    }
  });

  // Get pending access requests count (for dashboard)
  app.get("/api/vehicle-access-requests/pending/count", async (req, res) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ error: "Admin access required" });
      }

      const pending = await storage.getPendingVehicleAccessRequests();
      res.json({ count: pending.length });
    } catch (error) {
      res.status(500).json({ error: "Failed to get pending count" });
    }
  });

  // Update access request status
  app.patch("/api/vehicle-access-requests/:id", async (req, res) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ error: "Admin access required" });
      }

      const { status, adminNotes } = req.body;
      
      const updated = await storage.updateVehicleAccessRequest(req.params.id, {
        status,
        adminNotes,
        processedAt: new Date(),
        processedBy: req.session.userId
      });

      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update request" });
    }
  });

  return httpServer;
}
