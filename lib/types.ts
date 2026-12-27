export type Stop = { time: string; name: string; description: string; cost: number; address: string; lat: number | null; lng: number | null; rating?: number; verified: boolean };
export type Plan = { summary: string; demo: boolean; days: { day: number; title: string; stops: Stop[] }[] };
export type Trip = { id: string; destination: string; days: number; budget: number; interests: string; plan: Plan; createdAt: string };
export type TripInput = { destination: string; days: number; budget: number; interests: string };
