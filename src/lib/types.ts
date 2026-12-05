export type ContentStatus = "draft" | "scheduled" | "published";
export type LeadStatus = "New" | "Contacted" | "Qualified" | "Converted" | "Lost";

export interface MarketingContent {
  id: string;
  title: string;
  body: string;
  platform: string;
  status: ContentStatus;
  date: string;
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  objective: string;
  platforms: string[];
  duration: string;
  output: string;
  createdAt: string;
}

export interface BrandProfile {
  businessName: string;
  description: string;
  industry: string;
  targetAudience: string;
  tone: string;
  personality: string;
  language: string;
  products: string;
  services?: string;
  markets?: string[];
  competitors?: string;
  pricing?: string;
  goals?: string;
  website?: string;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  approvedClaims?: string;
  onboardingComplete?: boolean;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  status: LeadStatus;
  notes: string;
  createdAt: string;
}

export interface DailyBriefing {
  scheduledContent: MarketingContent[];
  newQualifiedLeads: Lead[];
  dueFollowUps: Lead[];
  generatedActions: string[];
}
