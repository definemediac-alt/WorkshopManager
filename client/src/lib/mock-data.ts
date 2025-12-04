
export interface Customer {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
  lastVisit: string;
  status: "Active" | "Pending" | "Completed";
  credentials?: { username: string; pin: string }; // Added mock credentials
}

export interface InspectionItem {
  id: string;
  category: string;
  name: string;
  status: "Good" | "Fair" | "Critical";
  percentage: number;
  notes?: string;
  images?: string[]; // Added support for images
}

export const customers: Customer[] = [
  { 
    id: "C001", 
    name: "Farrukh Farid", 
    phone: "+92 300 1234567", 
    vehicle: "Toyota Corolla", 
    plate: "ABC-123", 
    lastVisit: "2023-11-15", 
    status: "Active",
    credentials: { username: "farrukh123", pin: "1122" }
  },
  { 
    id: "C002", 
    name: "Ahmed Ali", 
    phone: "+92 321 7654321", 
    vehicle: "Honda Civic", 
    plate: "XYZ-789", 
    lastVisit: "2023-10-20", 
    status: "Completed",
    credentials: { username: "ahmed789", pin: "3344" }
  },
  { 
    id: "C003", 
    name: "Sarah Khan", 
    phone: "+92 333 5555555", 
    vehicle: "Suzuki Swift", 
    plate: "LEA-456", 
    lastVisit: "2023-12-01", 
    status: "Pending",
    credentials: { username: "sarah456", pin: "5566" }
  },
];

export const inspectionCategories = [
  {
    name: "Engine & Mechanical",
    items: [
      "Engine Oil Level & Condition", 
      "Coolant Level & Leaks", 
      "Transmission Fluid", 
      "Belts (Timing/Serpentine)", 
      "Engine Mounts",
      "Spark Plugs / Ignition",
      "Air Filter Condition"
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
      "Wheel Bearings"
    ]
  },
  {
    name: "Brakes & Tires",
    items: [
      "Front Brake Pads", 
      "Rear Brake Pads/Shoes", 
      "Brake Discs/Rotors", 
      "Brake Fluid Level",
      "Tire Tread Depth",
      "Tire Pressure (All 4 + Spare)",
      "Handbrake Adjustment"
    ]
  },
  {
    name: "Electrical & Wiring",
    items: [
      "Battery Health & Terminals", 
      "Alternator Charging", 
      "Headlights (High/Low)", 
      "Tail Lights & Indicators", 
      "Wiring Harness Check",
      "Fuse Box Inspection",
      "Self-Starter Motor"
    ]
  },
  {
    name: "Body & Exterior",
    items: [
      "Paint Condition / Scratches", 
      "Windshield & Wipers", 
      "Bumper Alignment", 
      "Door Locks & Hinges", 
      "Side Mirrors",
      "Undercarriage / Rust"
    ]
  },
  {
    name: "Interior & AC",
    items: [
      "AC Cooling Performance", 
      "Heater Function", 
      "Cabin Air Filter", 
      "Dashboard Warning Lights", 
      "Power Windows", 
      "Upholstery / Seats"
    ]
  }
];

export const mockInspections: Record<string, InspectionItem[]> = {
  "C001": [
    { id: "1", category: "Engine & Mechanical", name: "Engine Oil Level & Condition", status: "Good", percentage: 90, images: [] },
    { id: "2", category: "Engine & Mechanical", name: "Coolant Level & Leaks", status: "Fair", percentage: 60, images: [] },
    { id: "3", category: "Brakes & Tires", name: "Front Brake Pads", status: "Critical", percentage: 20, notes: "Needs immediate replacement", images: [] },
  ]
};
