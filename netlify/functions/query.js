import { logSearch } from "./utils/store.js";

const OPENVERSE_URL = "https://api.openverse.org/v1/images/";
const JSON_HEADERS = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };

export default async (req) => {
  try {
    const url = new URL(req.url);
    const match = url.pathname.match(/\/query\/(.+)$/);
    const search = match ? decodeURIComponent(match[1]).trim() : "";
    const page = Math.max(1, parseInt(url.searchParams.get("page"), 10) || 1);

    if (!search) {
      return new Response(
        JSON.stringify({ error: "Missing search term. Use /query/:search?page=n" }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const apiUrl = new URL(OPENVERSE_URL);
    apiUrl.searchParams.set("q", search);
    apiUrl.searchParams.set("page", String(page));
    apiUrl.searchParams.set("page_size", "20");

    const upstream = await fetch(apiUrl.toString(), {
      headers: { "User-Agent": "image-search-abstraction-layer (freeCodeCamp project)" },
    });

    if (!upstream.ok) {
      const details = await upstream.text();
      return new Response(
        JSON.stringify({ error: "Upstream image search failed", details: details.slice(0, 300) }),
        { status: 502, headers: JSON_HEADERS }
      );
    }

    const data = await upstream.json();
    const results = (data.results || []).map((item) => ({
      imageUrl: item.url,
      thumbnail: item.thumbnail,
      description: item.title || (item.tags || []).map((t) => t.name).join(", ") || search,
      pageUrl: item.foreign_landing_url,
      creator: item.creator || null,
      license: item.license
        ? `${item.license}${item.license_version ? " " + item.license_version : ""}`.toUpperCase()
        : null,
    }));

    await logSearch(search);

    return new Response(
      JSON.stringify({
        search,
        page,
        totalResults: data.result_count ?? results.length,
        results,
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Server error", details: String((err && err.message) || err) }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
};

export const config = { path: "/query/*" };
