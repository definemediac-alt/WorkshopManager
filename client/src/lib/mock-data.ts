
export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: string;
  plate: string;
  color: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  // Deprecating single vehicle fields in favor of vehicles array, but keeping for backward compat if needed temporarily
  vehicle: string; 
  plate: string;
  vehicles: Vehicle[]; // New: Multiple vehicles support
  lastVisit: string;
  status: "Active" | "Pending" | "Completed";
  credentials?: { username: string; pin: string }; 
  currentJobStatus?: "Checked In" | "Work In Progress" | "Job Done" | "Delivered"; // New: Job Status
}

export interface InspectionItem {
  id: string;
  category: string;
  name: string;
  status: "Good" | "Fair" | "Critical";
  percentage: number;
  notes?: string;
  images?: string[];
}

export interface InvoiceItem {
  id: string;
  desc: string;
  qty: number;
  price: number;
  type: "part" | "labor";
}

export interface Invoice {
  id: string;
  customerId: string;
  date: string;
  status: "Paid" | "Pending";
  items: InvoiceItem[];
  total: number;
}

export const customers: Customer[] = [
  { 
    id: "C001", 
    name: "Farrukh Farid", 
    phone: "+92 300 1234567", 
    vehicle: "Toyota Corolla", 
    plate: "ABC-123",
    vehicles: [
      { id: "V001", make: "Toyota", model: "Corolla Altis", year: "2022", plate: "ABC-123", color: "White" },
      { id: "V002", make: "Honda", model: "City", year: "2020", plate: "XYZ-999", color: "Black" }
    ],
    lastVisit: "2023-11-15", 
    status: "Active",
    currentJobStatus: "Work In Progress",
    credentials: { username: "farrukh123", pin: "1122" }
  },
  { 
    id: "C002", 
    name: "Ahmed Ali", 
    phone: "+92 321 7654321", 
    vehicle: "Honda Civic", 
    plate: "XYZ-789", 
    vehicles: [
      { id: "V003", make: "Honda", model: "Civic RS", year: "2023", plate: "XYZ-789", color: "Silver" }
    ],
    lastVisit: "2023-10-20", 
    status: "Completed",
    currentJobStatus: "Job Done",
    credentials: { username: "ahmed789", pin: "3344" }
  },
  { 
    id: "C003", 
    name: "Sarah Khan", 
    phone: "+92 333 5555555", 
    vehicle: "Suzuki Swift", 
    plate: "LEA-456", 
    vehicles: [
      { id: "V004", make: "Suzuki", model: "Swift DLX", year: "2021", plate: "LEA-456", color: "Red" }
    ],
    lastVisit: "2023-12-01", 
    status: "Pending",
    credentials: { username: "sarah456", pin: "5566" }
  },
];

export const inspectionCategories = [
  {
    name: "Engine / Mechanical / Hybrid",
    items: [
      "Engine Oil Level & Condition", 
      "Coolant Level & Leaks", 
      "Transmission Fluid", 
      "Belts (Timing/Serpentine)", 
      "Engine Mounts",
      "Spark Plugs / Ignition",
      "Air Filter Condition",
      "Engine Cover (Present/Missing)",
      "Engine Sound / Noise",
      "Hybrid Battery Health (SoC)",
      "Inverter Coolant Level",
      "Hybrid Fan Cleaning Status",
      "Regenerative Braking System",
      "Others"
    ]
  },
  {
    name: "Electrical & Wiring (Detailed)",
    items: [
      "Battery Health (12V) & Terminals",
      "Instrument Cluster / Meter",
      "Check Engine Light Status",
      "ECU / Computer Wiring Harness",
      "Fuse Box & Relays (Missing/Burnt)",
      "Alternator Charging & Belts",
      "Self-Starter Motor",
      "Loose / Hanging Wires (Engine Bay)",
      "Headlights (High/Low Beam)",
      "Tail Lights & Brake Lights",
      "Indicators / Turn Signals",
      "Fog Lights",
      "Horn Functionality",
      "Power Window Switches",
      "Side Mirror Motors",
      "Others"
    ]
  },
  {
    name: "Suspension & Steering",
    items: [
      "Front Shocks/Struts", 
      "Rear Shocks/Struts", 
      "Control Arm Bushings", 
      "Ball Joints", 
      "Tie Rod Ends",
      "Power Steering Fluid",
      "Wheel Bearings",
      "Axle Boots (Torn/Leaking)",
      "Others"
    ]
  },
  {
    name: "Brakes & Tires",
    items: [
      "Front Brake Pads", 
      "Rear Brake Pads/Shoes", 
      "Brake Discs/Rotors", 
      "Brake Fluid Level",
      "ABS System Check",
      "Tire Tread Depth",
      "Tire Pressure (All 4 + Spare)",
      "Handbrake Adjustment",
      "Wheel Nuts (Missing/Loose)",
      "Others"
    ]
  },
  {
    name: "Body & Exterior",
    items: [
      "Paint Condition / Scratches", 
      "Windshield & Wipers", 
      "Bumper Alignment", 
      "Door Locks & Hinges", 
      "Side Mirrors (Glass)",
      "Undercarriage / Rust",
      "Logos / Monograms (Missing)",
      "Mud Flaps",
      "Others"
    ]
  },
  {
    name: "Interior & AC",
    items: [
      "AC Cooling Performance", 
      "Heater Function", 
      "Cabin Air Filter", 
      "Dashboard Condition (Cracks/Damage)",
      "Upholstery / Seats",
      "Floor Mats",
      "Sun Visors",
      "Audio / Infotainment System",
      "Others"
    ]
  }
];

export const mockInspections: Record<string, InspectionItem[]> = {
  "C001": [
    { id: "1", category: "Engine & Mechanical", name: "Engine Oil Level & Condition", status: "Good", percentage: 90, images: [] },
    { id: "2", category: "Engine & Mechanical", name: "Coolant Level & Leaks", status: "Fair", percentage: 60, images: [] },
    { id: "3", category: "Brakes & Tires", name: "Front Brake Pads", status: "Critical", percentage: 20, notes: "Needs immediate replacement", images: ["https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=200&h=200"] },
  ]
};

export const mockInvoices: Invoice[] = [
  {
    id: "INV-1024",
    customerId: "C001",
    date: "2023-12-04",
    status: "Paid",
    total: 15000,
    items: [
      { id: "1", desc: "Engine Oil (4L) - Synthetic", qty: 1, price: 8500, type: "part" },
      { id: "2", desc: "Oil Filter - Genuine", qty: 1, price: 1500, type: "part" },
      { id: "3", desc: "Brake Pads Replacement", qty: 1, price: 2500, type: "labor" },
      { id: "4", desc: "General Service Charges", qty: 1, price: 2500, type: "labor" }
    ]
  },
  {
    id: "INV-1023",
    customerId: "C002",
    date: "2023-11-20",
    status: "Paid",
    total: 3500,
    items: [
      { id: "1", desc: "Car Wash & Detailing", qty: 1, price: 3500, type: "labor" }
    ]
  }
];
