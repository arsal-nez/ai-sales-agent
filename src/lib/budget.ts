import { getRedis } from "./redis";

const DAILY_BUDGET_USD = parseFloat(process.env.DAILY_BUDGET_USD ?? "5");

let memorySpend = 0;
let memoryDate = "";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function recordSpend(costUsd: number): Promise<void> {
  const redis = getRedis();
  const key = `budget:${todayKey()}`;

  if (redis) {
    try {
      await redis.incrbyfloat(key, costUsd);
      await redis.expire(key, 86400 * 2);
      return;
    } catch {}
  }
  {
    const today = todayKey();
    if (memoryDate !== today) {
      memorySpend = 0;
      memoryDate = today;
    }
    memorySpend += costUsd;
  }
}

export async function getDailySpend(): Promise<number> {
  const redis = getRedis();
  const key = `budget:${todayKey()}`;

  if (redis) {
    try {
      const val = await redis.get<number>(key);
      return val ?? 0;
    } catch {}
  }

  const today = todayKey();
  if (memoryDate !== today) return 0;
  return memorySpend;
}

export async function isBudgetExhausted(): Promise<boolean> {
  const spent = await getDailySpend();
  return spent >= DAILY_BUDGET_USD;
}

export function getDailyBudgetLimit(): number {
  return DAILY_BUDGET_USD;
}
