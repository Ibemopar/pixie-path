export interface FamilyMember {
  id: string;
  name: string;
  age: number;
  heightInches: number;
  thrillLevel: 1 | 2 | 3 | 4 | 5;
  hasLightningLane: boolean;
  mustDos: string[];
}

export interface FamilyProfile {
  members: FamilyMember[];
  visitDate: string;    // ISO date string
  arrivalTime: string;  // HH:MM
  departureTime: string; // HH:MM
  parkId: string;
}

export interface RideData {
  id: string;
  name: string;
  waitMinutes: number | null;
  status: 'operating' | 'down' | 'closed' | 'refurbishment';
  heightInches?: number;
  thrillLevel?: 1 | 2 | 3 | 4 | 5;
  hasLightningLane: boolean;
  llPrice?: number;
  llNextAvailable?: string; // ISO timestamp
  source: 'api' | 'screenshot';
}

export interface LLEntry {
  rideId: string;
  rideName: string;
  windowStart: string; // HH:MM
  windowEnd: string;   // HH:MM
  memberId: string;
  source: 'screenshot';
}

export interface ParkSnapshot {
  parkId: string;
  capturedAt: string;
  rides: RideData[];
  llBookings: LLEntry[];
}

export interface PlanStep {
  id: string;
  type: 'ride' | 'lightning_lane' | 'walk' | 'break' | 'food' | 'show';
  attractionName: string;
  startTime: string;   // HH:MM
  durationMinutes: number;
  waitMinutes?: number;
  priority: 'must_do' | 'high' | 'medium' | 'low';
  llWindowOpensAt?: string;
  notes?: string;
}

export interface DayPlan {
  steps: PlanStep[];
  tips: string[];
  generatedAt: string;
  parkId: string;
}

export interface ParsedScreenshot {
  rides: Array<{ id?: string; name: string; waitMinutes: number | null; status: string }>;
  llBookings: Array<{ rideName: string; windowStart: string; windowEnd: string; memberId?: string }>;
}
