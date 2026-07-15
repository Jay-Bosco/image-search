import { getRecentSearches } from "./utils/store.js";

const JSON_HEADERS = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };

export default async (req) => {
  try {
    const url = new URL(req.url);
    const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get("limit"), 10) || 20));
    const recent = await getRecentSearches(limit);

    return new Response(JSON.stringify(recent), { status: 200, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Server error", details: String((err && err.message) || err) }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
};

export const config = { path: ["/recent", "/recent/"] };
