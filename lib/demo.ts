import type { Plan, Stop, TripInput } from "./types";
type P = [string, number, number, number];
const SAMPLES: Record<string, P[]> = {
  jaipur: [["Amber Fort",26.9855,75.8513,200],["Laxmi Misthan Bhandar",26.9196,75.8235,450],["Hawa Mahal",26.9239,75.8267,50],["City Palace",26.9258,75.8237,300],["Jantar Mantar",26.9248,75.8246,50],["Tapri Central",26.9059,75.8070,350],["Nahargarh Fort",26.9373,75.8155,100],["Rawat Mishthan Bhandar",26.9220,75.7970,200],["Albert Hall Museum",26.9116,75.8195,50],["Jaigarh Fort",26.9851,75.8456,100],["Anokhi Cafe",26.9110,75.8010,600],["Patrika Gate",26.8416,75.8006,0]],
  manali: [["Hadimba Devi Temple",32.2483,77.1806,0],["Cafe 1947",32.2560,77.1790,600],["Mall Road",32.2432,77.1892,200],["Manu Temple",32.2555,77.1765,0],["Johnson's Cafe",32.2470,77.1870,800],["Vashisht Hot Springs",32.2663,77.1886,0],["Jogini Falls",32.2770,77.1870,0],["Van Vihar",32.2440,77.1885,50],["Solang Valley",32.3166,77.1575,500]],
};
export function demoPlan({ destination, days }: TripInput): Plan {
  const places = SAMPLES[destination.trim().toLowerCase().split(",")[0]];
  const times = ["09:30 AM", "01:00 PM", "05:00 PM"];
  return {
    demo: true,
    summary: places ? `A sample ${days}-day route through ${destination}. Costs are rough per-person estimates.` : `Demo placeholder for ${destination}. Add AI_API_KEY for real places (samples exist for Jaipur and Manali).`,
    days: Array.from({ length: days }, (_, d) => ({
      day: d + 1,
      title: `Day ${d + 1} in ${destination}`,
      stops: times.map((time, i): Stop => {
        const n = d * 3 + i;
        const p = places?.[n % places.length];
        const repeat = places && n >= places.length;
        return { time, name: p ? p[0] + (repeat ? " (revisit)" : "") : `${["Main landmark", "Local lunch spot", "Evening market"][i]}, ${destination}`, description: p ? "A popular stop. Check opening hours before you go." : "Sample placeholder stop.", cost: p ? p[3] : [200, 400, 300][i], address: destination, lat: p?.[1] ?? null, lng: p?.[2] ?? null, verified: false };
      }),
    })),
  };
}
