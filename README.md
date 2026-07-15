# Image Search Abstraction Layer

A freeCodeCamp "APIs and Microservices" project: a full-stack JavaScript app that
proxies image search requests to [Openverse](https://openverse.org) and keeps a
log of recently submitted search strings.

## User stories

- Get image URLs, a description, and the source page URL for a set of images
  relating to a given search string.
- Paginate through results with `?page=n`.
- Get a list of the most recently submitted search strings.

## API

### `GET /query/:search?page=n`

```
GET /query/lolcats%20funny?page=2
```

```json
{
  "search": "lolcats funny",
  "page": 2,
  "totalResults": 4821,
  "results": [
    {
      "imageUrl": "https://...",
      "thumbnail": "https://...",
      "description": "a funny cat",
      "pageUrl": "https://...",
      "creator": "someone",
      "license": "CC BY 2.0"
    }
  ]
}
```

### `GET /recent`

```json
[{ "term": "lolcats funny", "when": "2026-07-15T12:00:00.000Z" }]
```

## Stack

- **Hosting/runtime:** Netlify (static frontend + Netlify Functions)
- **Image data:** [Openverse API](https://api.openverse.org) (no API key required)
- **Recent-search storage:** [Netlify Blobs](https://docs.netlify.com/blobs/overview/)
  (persistent key/value store scoped to the site, no external DB needed)
- **Frontend:** plain HTML/CSS/vanilla JS (`public/`)

## Local development

```bash
npm install
npm run dev   # runs `netlify dev`, serving the frontend + functions on localhost
```

## Deploy

```bash
netlify deploy --prod
```
