export type DashboardStats = {
  totalAgencies: number;
  totalContacts: number;
  unlockedToday: number;
  remainingUnlocks: number;
  tierLimit: number;
  recentUnlocks: Array<{
    id: string;
    contactName: string;
    agencyName: string;
    unlockedAt: Date;
  }>;
};
