export interface DailyUsageData {
  unlockCount: number;
  limit: number;
  remaining: number;
  date: Date;
}

export interface UnlockCheckData {
  canUnlock: boolean;
  reason?: string;
  unlockCount: number;
  limit: number;
}
