"use client";

import type { BrandProfile, Campaign, Lead, MarketingContent } from "./types";

export const defaultBrand: BrandProfile = {
  businessName: "NYTECH AI & Software Solutions",
  description: "We build intelligent software solutions and AI automation for businesses.",
  industry: "Technology",
  targetAudience: "Business owners and organizations",
  tone: "Professional",
  personality: "Innovative, trustworthy, practical",
  language: "English",
  products: "AI automation, software development, digital solutions",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(value));
}

export function getContents() { return read<MarketingContent[]>("nytech.contents", []); }
export function setContents(value: MarketingContent[]) { write("nytech.contents", value); }
export function getCampaigns() { return read<Campaign[]>("nytech.campaigns", []); }
export function setCampaigns(value: Campaign[]) { write("nytech.campaigns", value); }
export function getBrand() { return read<BrandProfile>("nytech.brand", defaultBrand); }
export function setBrand(value: BrandProfile) { write("nytech.brand", value); }
export function getLeads() { return read<Lead[]>("nytech.leads", []); }
export function setLeads(value: Lead[]) { write("nytech.leads", value); }
