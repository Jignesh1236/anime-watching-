# Anime Streaming API Documentation

Live-scrapes anime data from **aniwatchtv.to** (primary) with automatic fallback to **hianimes.se**.

Base URL: `http://localhost:5000` (development)

---

## Table of Contents

1. [Home Page](#1-home-page)
2. [Search](#2-search)
3. [Search Suggestions](#3-search-suggestions)
4. [Anime Info](#4-anime-info)
5. [Episode List](#5-episode-list)
6. [Episode Servers](#6-episode-servers)
7. [Streaming Sources](#7-streaming-sources)
8. [Browse by Category](#8-browse-by-category)
9. [Browse by Genre](#9-browse-by-genre)
10. [Browse by Producer / Studio](#10-browse-by-producer--studio)
11. [A-Z List](#11-a-z-list)
12. [Airing Schedule](#12-airing-schedule)
13. [How to Get Streaming Links](#how-to-get-streaming-links-step-by-step)

---

## 1. Home Page

Returns spotlight anime, trending, latest episodes, top upcoming, top 10, top airing, most popular, most favorite, latest completed, and genre list.

```
GET /api/home
```

**Response**
```json
{
  "spotlightAnimes": [
    {
      "rank": 1,
      "id": "one-piece-100",
      "name": "One Piece",
      "jname": "One Piece",
      "description": "...",
      "poster": "https://cdn.noitatnemucod.net/...",
      "episodes": { "sub": 1155, "dub": 1143 },
      "type": "TV",
      "otherInfo": ["HD", "24m", "TV"]
    }
  ],
  "trendingAnimes": [ { "rank": 1, "id": "...", "name": "...", "jname": "...", "poster": "..." } ],
  "latestEpisodeAnimes": [ { ...Anime } ],
  "topUpcomingAnimes": [ { ...Anime } ],
  "top10Animes": {
    "today":  [ { "rank": 1, "id": "...", "name": "...", "episodes": { "sub": 11, "dub": 8 } } ],
    "week":   [ { ...Top10Anime } ],
    "month":  [ { ...Top10Anime } ]
  },
  "topAiringAnimes":      [ { ...MostPopularAnime } ],
  "mostPopularAnimes":    [ { ...MostPopularAnime } ],
  "mostFavoriteAnimes":   [ { ...MostPopularAnime } ],
  "latestCompletedAnimes":[ { ...MostPopularAnime } ],
  "genres": ["Action", "Adventure", "Comedy", "..."]
}
```

---

## 2. Search

Search for anime by title with optional pagination.

```
GET /api/search?q={query}&page={page}
```

| Parameter | Type   | Required | Default | Description          |
|-----------|--------|----------|---------|----------------------|
| `q`       | string | Yes      | —       | Search query         |
| `page`    | number | No       | `1`     | Page number          |

**Example**
```
GET /api/search?q=naruto&page=1
```

**Response**
```json
{
  "animes": [
    {
      "id": "naruto-677",
      "name": "Naruto",
      "jname": "Naruto",
      "poster": "https://cdn.noitatnemucod.net/...",
      "duration": "24m",
      "type": "TV",
      "rating": "PG-13",
      "episodes": { "sub": 220, "dub": 220 }
    }
  ],
  "mostPopularAnimes": [ { ...MostPopularAnime } ],
  "currentPage": 1,
  "totalPages": 5,
  "hasNextPage": true
}
```

---

## 3. Search Suggestions

Returns fast autocomplete suggestions as you type.

```
GET /api/suggestions?q={query}
```

| Parameter | Type   | Required | Description       |
|-----------|--------|----------|-------------------|
| `q`       | string | Yes      | Partial search query |

**Example**
```
GET /api/suggestions?q=attack
```

**Response**
```json
{
  "suggestions": [
    {
      "id": "attack-on-titan-112",
      "name": "Attack on Titan",
      "jname": "Shingeki no Kyojin",
      "poster": "https://cdn.noitatnemucod.net/...",
      "moreInfo": ["TV", "25 eps"]
    }
  ]
}
```

---

## 4. Anime Info

Full details about a single anime: description, stats, seasons, related and recommended anime.

```
GET /api/anime/:animeId
```

| Parameter | Type   | Description                              |
|-----------|--------|------------------------------------------|
| `animeId` | string | The unique anime ID (slug from search)   |

**Example**
```
GET /api/anime/steinsgate-3
```

**Response**
```json
{
  "anime": {
    "info": {
      "id": "steinsgate-3",
      "anilistId": 9253,
      "malId": 9253,
      "name": "Steins;Gate",
      "jname": "Steins;Gate",
      "poster": "https://cdn.noitatnemucod.net/...",
      "description": "...",
      "stats": {
        "rating": "PG-13",
        "quality": "HD",
        "episodes": { "sub": 24, "dub": 24 },
        "type": "TV",
        "duration": "24m"
      },
      "promotionalVideos": [],
      "charactersVoiceActors": []
    },
    "moreInfo": {
      "japanese": "シュタインズ・ゲート",
      "aired": "Apr 6, 2011 to Sep 14, 2011",
      "premiered": "Spring 2011",
      "duration": "24m",
      "status": "Finished Airing",
      "malscore": "9.07",
      "genres": ["Sci-Fi", "Thriller"],
      "studios": "White Fox"
    }
  },
  "seasons": [
    { "id": "steinsgate-3", "name": "Steins;Gate", "title": "Season 1", "poster": "...", "isCurrent": true }
  ],
  "mostPopularAnimes": [ { ...MostPopularAnime } ],
  "relatedAnimes":     [ { ...MostPopularAnime } ],
  "recommendedAnimes": [ { ...Anime } ]
}
```

---

## 5. Episode List

Returns all episodes for an anime with their IDs (needed for streaming).

```
GET /api/anime/:animeId/episodes
```

**Example**
```
GET /api/anime/steinsgate-3/episodes
```

**Response**
```json
{
  "totalEpisodes": 24,
  "episodes": [
    {
      "episodeId": "steinsgate-3?ep=214",
      "number": 1,
      "title": "Turning Point",
      "isFiller": false
    },
    {
      "episodeId": "steinsgate-3?ep=215",
      "number": 2,
      "title": "Time Travel Paranoia",
      "isFiller": false
    }
  ]
}
```

> The `episodeId` (e.g. `steinsgate-3?ep=214`) is the key value used in the next two endpoints.

---

## 6. Episode Servers

Returns the list of available streaming servers for a given episode, separated by sub / dub / raw.

```
GET /api/episode/servers?id={episodeId}
```

| Parameter   | Type   | Required | Description                         |
|-------------|--------|----------|-------------------------------------|
| `id`        | string | Yes      | Episode ID from `/episodes` response |

**Example**
```
GET /api/episode/servers?id=steinsgate-3?ep=214
```

**Response**
```json
{
  "episodeId": "steinsgate-3?ep=214",
  "episodeNo": 1,
  "sub": [
    { "serverName": "hd-1", "serverId": 4 },
    { "serverName": "hd-2", "serverId": 1 },
    { "serverName": "megacloud", "serverId": null }
  ],
  "dub": [
    { "serverName": "hd-1", "serverId": 4 }
  ],
  "raw": []
}
```

---

## 7. Streaming Sources

Returns the actual M3U8 streaming URLs, subtitle tracks, and intro timestamps for an episode.

```
GET /api/episode/sources?id={episodeId}&server={server}&category={category}
```

| Parameter  | Type   | Required | Default  | Description                                  |
|------------|--------|----------|----------|----------------------------------------------|
| `id`       | string | Yes      | —        | Episode ID from `/episodes` response         |
| `server`   | string | No       | `hd-1`   | Server name (see below)                      |
| `category` | string | No       | `sub`    | `sub`, `dub`, or `raw`                       |

**Available servers**

| Server Name  | Alias          |
|--------------|----------------|
| `hd-1`       | VidStreaming    |
| `hd-2`       | VidCloud       |
| `megacloud`  | MegaCloud       |
| `streamsb`   | StreamSB       |
| `streamtape` | StreamTape      |

**Example**
```
GET /api/episode/sources?id=steinsgate-3?ep=214&server=hd-1&category=sub
```

**Response**
```json
{
  "headers": {
    "Referer": "https://megacloud.tv/"
  },
  "intro": {
    "start": 0,
    "end": 94
  },
  "sources": [
    {
      "url": "https://xxx.megacloud.tv/path/to/master.m3u8",
      "quality": "auto",
      "isM3U8": true
    }
  ],
  "subtitles": [
    {
      "url": "https://cdn.example.com/subtitles/en.vtt",
      "lang": "English"
    },
    {
      "url": "https://cdn.example.com/subtitles/fr.vtt",
      "lang": "French"
    }
  ],
  "embedURL": "https://megacloud.tv/embed/...",
  "download": "https://megacloud.tv/download/..."
}
```

---

## 8. Browse by Category

Browse paginated anime lists by a fixed category.

```
GET /api/category/:category?page={page}
```

**Available categories**

| Value               | Description              |
|---------------------|--------------------------|
| `top-airing`        | Currently airing         |
| `most-popular`      | All-time most popular    |
| `most-favorite`     | Most favorited           |
| `recently-updated`  | Latest episode updates   |
| `recently-added`    | Newly added              |
| `top-upcoming`      | Upcoming releases        |
| `subbed-anime`      | Has subtitles            |
| `dubbed-anime`      | Has English dub          |
| `movie`             | Movies                   |
| `tv`                | TV series                |
| `ova`               | OVAs                     |
| `ona`               | ONAs                     |
| `special`           | Specials                 |
| `completed`         | Finished airing          |

**Example**
```
GET /api/category/top-airing?page=1
```

**Response**
```json
{
  "animes": [ { ...Anime } ],
  "genres": ["Action", "..."],
  "top10Animes": { "today": [], "week": [], "month": [] },
  "category": "Top Airing Anime",
  "currentPage": 1,
  "totalPages": 10,
  "hasNextPage": true
}
```

---

## 9. Browse by Genre

Browse anime by genre name.

```
GET /api/genre/:genre?page={page}
```

**Example**
```
GET /api/genre/action?page=1
GET /api/genre/slice-of-life?page=2
```

**Common genre slugs:** `action`, `adventure`, `comedy`, `drama`, `ecchi`, `fantasy`, `harem`, `horror`, `isekai`, `magic`, `mecha`, `mystery`, `psychological`, `romance`, `school`, `sci-fi`, `shounen`, `slice-of-life`, `sports`, `supernatural`, `thriller`

**Response** — same shape as `/api/category`

---

## 10. Browse by Producer / Studio

Browse anime from a specific production studio.

```
GET /api/producer/:producer?page={page}
```

**Example**
```
GET /api/producer/toei-animation?page=1
GET /api/producer/mappa?page=1
```

The producer slug is the lowercase, hyphenated studio name.

**Response** — same shape as `/api/category`

---

## 11. A-Z List

Browse all anime sorted alphabetically.

```
GET /api/az-list?sort={letter}&page={page}
```

| Parameter | Type   | Required | Default | Description                         |
|-----------|--------|----------|---------|-------------------------------------|
| `sort`    | string | No       | `0-9`   | Starting letter or `0-9` for numbers |
| `page`    | number | No       | `1`     | Page number                         |

**Example**
```
GET /api/az-list?sort=a&page=1
GET /api/az-list?sort=0-9&page=1
```

---

## 12. Airing Schedule

Get the estimated airing schedule for a specific date.

```
GET /api/schedule?date={YYYY-MM-DD}&tzOffset={minutes}
```

| Parameter  | Type   | Required | Default | Description                                      |
|------------|--------|----------|---------|--------------------------------------------------|
| `date`     | string | Yes      | —       | Date in `YYYY-MM-DD` format                      |
| `tzOffset` | number | No       | `0`     | Timezone offset in minutes from UTC (e.g. `-300` for EST) |

**Example**
```
GET /api/schedule?date=2026-03-23&tzOffset=0
```

---

## How to Get Streaming Links (Step-by-Step)

Follow these steps to go from an anime name to a playable video stream.

### Step 1 — Find the anime ID

Search for the anime you want:

```
GET /api/search?q=steins gate
```

From the response, grab the `id` field of the desired result:
```json
{ "id": "steinsgate-3", "name": "Steins;Gate", ... }
```

---

### Step 2 — Get the episode list

```
GET /api/anime/steinsgate-3/episodes
```

From the response, pick the episode you want and copy its `episodeId`:
```json
{ "episodeId": "steinsgate-3?ep=214", "number": 1, "title": "Turning Point" }
```

---

### Step 3 — (Optional) Check available servers

```
GET /api/episode/servers?id=steinsgate-3?ep=214
```

This shows you which servers have sub/dub/raw for that episode so you know what to request.

---

### Step 4 — Fetch the streaming sources

```
GET /api/episode/sources?id=steinsgate-3?ep=214&server=hd-1&category=sub
```

Response:
```json
{
  "sources": [
    { "url": "https://xxx.megacloud.tv/.../master.m3u8", "quality": "auto", "isM3U8": true }
  ],
  "subtitles": [
    { "url": "https://cdn.example.com/en.vtt", "lang": "English" }
  ],
  "headers": { "Referer": "https://megacloud.tv/" },
  "intro": { "start": 0, "end": 94 }
}
```

---

### Step 5 — Play the stream

Feed the M3U8 URL into any HLS-compatible player. Remember to pass the `Referer` header from the response.

**HLS.js (browser)**
```js
const { sources, subtitles, headers } = await fetch(
  '/api/episode/sources?id=steinsgate-3?ep=214&server=hd-1&category=sub'
).then(r => r.json());

const hls = new Hls();
hls.loadSource(sources[0].url);
hls.attachMedia(videoElement);
```

**mpv (CLI)**
```bash
mpv "https://xxx.megacloud.tv/.../master.m3u8" \
  --referrer="https://megacloud.tv/"
```

**VLC (CLI)**
```bash
vlc --http-referrer="https://megacloud.tv/" \
  "https://xxx.megacloud.tv/.../master.m3u8"
```

---

## Notes

- All IDs are slugs (lowercase, hyphenated), e.g. `one-piece-100`, `steinsgate-3`.
- Episode IDs have the format `{animeId}?ep={number}`.
- Streaming URLs are time-limited and tied to the referer. Always pass the `headers.Referer` value when playing.
- The `intro` field gives timestamps (in seconds) for the OP/intro sequence — useful for a skip-intro button.
- If a server fails, try `hd-2` or `megacloud` as alternatives.
- All endpoints return `{ "message": "..." }` with an appropriate HTTP status on error.
