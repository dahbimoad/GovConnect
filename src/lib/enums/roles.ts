import { z } from "zod";

// GovConnect user tiers
export const TIER_OPTIONS = z.enum(["FREE", "PRO", "ENTERPRISE"]);

// For admin purposes only
export const ROLE_OPTIONS = z.enum(["ADMIN", "USER"]);
