import { db } from "./db";

export async function allowRequest(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [mine, total] = await Promise.all([
    db.rateHit.count({ where: { ip, createdAt: { gte: hourAgo } } }),
    db.rateHit.count({ where: { createdAt: { gte: dayAgo } } }),
  ]);
  if (mine >= 5 || total >= 50) return false;
  await db.rateHit.create({ data: { ip } });
  return true;
}