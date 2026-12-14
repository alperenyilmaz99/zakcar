export const VEHICLE_GROUPS = ["Ekonomik", "Orta", "Lüks", "Üst", "SUV", "Minibüs", "Minivan"] as const;

export type VehicleGroup = (typeof VEHICLE_GROUPS)[number];
