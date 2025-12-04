
export interface Customer {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
  lastVisit: string;
  status: "Active" | "Pending" | "Completed";
}

export interface InspectionItem {
  id: string;
  category: string;
  name: string;
  status: "Good" | "Fair" | "Critical";
  percentage: number;
  notes?: string;
}

export const customers: Customer[] = [
  { id: "C001", name: "Farrukh Farid", phone: "+92 300 1234567", vehicle: "Toyota Corolla", plate: "ABC-123", lastVisit: "2023-11-15", status: "Active" },
  { id: "C002", name: "Ahmed Ali", phone: "+92 321 7654321", vehicle: "Honda Civic", plate: "XYZ-789", lastVisit: "2023-10-20", status: "Completed" },
  { id: "C003", name: "Sarah Khan", phone: "+92 333 5555555", vehicle: "Suzuki Swift", plate: "LEA-456", lastVisit: "2023-12-01", status: "Pending" },
];

export const inspectionCategories = [
  {
    name: "Engine & Fluids",
    items: ["Engine Oil Level", "Coolant Level", "Brake Fluid", "Transmission Fluid", "Belts & Hoses"]
  },
  {
    name: "Suspension & Brakes",
    items: ["Brake Pads (Front)", "Brake Pads (Rear)", "Shock Absorbers", "Wheel Alignment", "Tire Pressure"]
  },
  {
    name: "Body & Exterior",
    items: ["Paint Condition", "Windshield", "Lights & Indicators", "Bumpers", "Mirrors"]
  },
  {
    name: "Interior & Electronics",
    items: ["AC Performance", "Dashboard Lights", "Power Windows", "Upholstery", "Music System"]
  }
];

export const mockInspections: Record<string, InspectionItem[]> = {
  "C001": [
    { id: "1", category: "Engine & Fluids", name: "Engine Oil Level", status: "Good", percentage: 90 },
    { id: "2", category: "Engine & Fluids", name: "Coolant Level", status: "Fair", percentage: 60 },
    { id: "3", category: "Suspension & Brakes", name: "Brake Pads (Front)", status: "Critical", percentage: 20, notes: "Needs immediate replacement" },
  ]
};
