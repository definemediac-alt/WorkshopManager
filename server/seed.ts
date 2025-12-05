import { storage } from "./storage";
import bcrypt from "bcrypt";

async function seed() {
  try {
    console.log("Starting seed...");

    const hashedPassword = await bcrypt.hash("admin123", 10);
    await storage.createUser({
      username: "admin",
      password: hashedPassword,
    });
    console.log("✓ Created staff user: admin / admin123");

    const customerPassword = await bcrypt.hash("customer123", 10);
    const customer1 = await storage.createCustomer({
      name: "Ahmed Khan",
      phone: "+92-300-1234567",
      email: "ahmed@example.com",
      username: "ahmed",
      password: customerPassword,
      status: "Active",
    });
    console.log("✓ Created customer: ahmed / customer123");

    const customer2 = await storage.createCustomer({
      name: "Sara Malik",
      phone: "+92-321-9876543",
      email: "sara@example.com",
      username: "sara",
      password: customerPassword,
      status: "Active",
    });
    console.log("✓ Created customer: sara / customer123");

    const vehicle1 = await storage.createVehicle({
      customerId: customer1.id,
      make: "Toyota",
      model: "Corolla",
      year: 2020,
      plate: "ABC-123",
      color: "Silver",
      isHybrid: false,
    });
    console.log("✓ Created vehicle: Toyota Corolla (ABC-123)");

    const vehicle2 = await storage.createVehicle({
      customerId: customer1.id,
      make: "Honda",
      model: "Civic Hybrid",
      year: 2022,
      plate: "XYZ-789",
      color: "Blue",
      isHybrid: true,
    });
    console.log("✓ Created vehicle: Honda Civic Hybrid (XYZ-789)");

    const vehicle3 = await storage.createVehicle({
      customerId: customer2.id,
      make: "Suzuki",
      model: "Swift",
      year: 2021,
      plate: "LEA-456",
      color: "Red",
      isHybrid: false,
    });
    console.log("✓ Created vehicle: Suzuki Swift (LEA-456)");

    const job1 = await storage.createJob({
      vehicleId: vehicle1.id,
      customerId: customer1.id,
      status: "Checked In",
      notes: "Full service required",
    });
    console.log("✓ Created job for Toyota Corolla");

    await storage.createInspection({
      jobId: job1.id,
      vehicleId: vehicle1.id,
      inspectionType: "Before Service",
      data: {
        engine: { status: "good", notes: "Clean oil" },
        brakes: { status: "warning", notes: "Pads at 30%" },
        tires: { status: "good", notes: "Good tread depth" },
      },
      overallScore: 75,
    });
    console.log("✓ Created inspection for job");

    await storage.createInvoice({
      invoiceNumber: "INV-2025-0001",
      jobId: job1.id,
      customerId: customer1.id,
      vehicleId: vehicle1.id,
      subtotal: 12500,
      taxRate: 0,
      taxAmount: 0,
      discount: 0,
      amount: 12500,
      status: "Unpaid",
      items: [
        { name: "Oil Change", price: 3500 },
        { name: "Brake Pad Replacement", price: 9000 },
      ],
    });
    console.log("✓ Created invoice");

    console.log("\n✅ Seed completed successfully!");
    console.log("\nTest Credentials:");
    console.log("Staff Login: admin / admin123");
    console.log("Customer Login: ahmed / customer123 or sara / customer123");
    
  } catch (error) {
    console.error("Seed failed:", error);
  }
  
  process.exit(0);
}

seed();
