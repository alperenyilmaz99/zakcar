export const VEHICLE_GROUPS = ["Ekonomik", "Orta", "SUV", "Minivan", "Minibüs", "Üst", "Lüks"] as const;

export type VehicleGroup = (typeof VEHICLE_GROUPS)[number];
