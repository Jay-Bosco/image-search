import { getStore } from "@netlify/blobs";

const STORE_NAME = "image-search";
const RECENT_KEY = "recent-searches";
const MAX_ENTRIES = 50;

function store() {
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

export async function logSearch(term) {
  const existing = (await store().get(RECENT_KEY, { type: "json" })) || [];
  const entry = { term, when: new Date().toISOString() };
  const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
  await store().setJSON(RECENT_KEY, updated);
  return entry;
}

export async function getRecentSearches(limit = 20) {
  const existing = (await store().get(RECENT_KEY, { type: "json" })) || [];
  return existing.slice(0, limit);
}
