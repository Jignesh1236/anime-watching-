import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const { HiAnime } = await import("../aniwatch/src/index.js");
  const scraper = new HiAnime.Scraper();

  // Home page data
  app.get("/api/home", async (req, res) => {
    try {
      const data = await scraper.getHomePage();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch home page" });
    }
  });

  // Search anime
  app.get("/api/search", async (req, res) => {
    const q = req.query.q as string;
    const page = parseInt(req.query.page as string) || 1;
    if (!q) return res.status(400).json({ message: "Query is required" });
    try {
      const data = await scraper.search(q, page);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Search failed" });
    }
  });

  // Search suggestions (autocomplete)
  app.get("/api/suggestions", async (req, res) => {
    const q = req.query.q as string;
    if (!q) return res.status(400).json({ message: "Query is required" });
    try {
      const data = await scraper.searchSuggestions(q);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch suggestions" });
    }
  });

  // Anime info
  app.get("/api/anime/:animeId", async (req, res) => {
    const { animeId } = req.params;
    try {
      const data = await scraper.getInfo(animeId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch anime info" });
    }
  });

  // Episode list for an anime
  app.get("/api/anime/:animeId/episodes", async (req, res) => {
    const { animeId } = req.params;
    try {
      const data = await scraper.getEpisodes(animeId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch episodes" });
    }
  });

  // Available servers for an episode
  // episodeId format: animeId?ep=episodeNumber  e.g. steinsgate-3?ep=230
  app.get("/api/episode/servers", async (req, res) => {
    const episodeId = req.query.id as string;
    if (!episodeId) return res.status(400).json({ message: "Episode id is required" });
    try {
      const data = await scraper.getEpisodeServers(episodeId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch episode servers" });
    }
  });

  // Streaming sources for an episode (M3U8 + subtitles)
  // server: hd-1 (default), hd-2, megacloud, streamsb, streamtape
  // category: sub (default), dub, raw
  app.get("/api/episode/sources", async (req, res) => {
    const episodeId = req.query.id as string;
    const server = (req.query.server as string) || "hd-1";
    const category = (req.query.category as string) || "sub";
    if (!episodeId) return res.status(400).json({ message: "Episode id is required" });
    try {
      const data = await scraper.getEpisodeSources(episodeId, server as any, category as any);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch episode sources" });
    }
  });

  // Browse by category
  app.get("/api/category/:category", async (req, res) => {
    const { category } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    try {
      const data = await scraper.getCategoryAnime(category as any, page);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch category" });
    }
  });

  // Browse by genre
  app.get("/api/genre/:genre", async (req, res) => {
    const { genre } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    try {
      const data = await scraper.getGenreAnime(genre, page);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch genre" });
    }
  });

  // Browse by producer/studio
  app.get("/api/producer/:producer", async (req, res) => {
    const { producer } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    try {
      const data = await scraper.getProducerAnimes(producer, page);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch producer" });
    }
  });

  // A-Z anime list
  app.get("/api/az-list", async (req, res) => {
    const sort = (req.query.sort as string) || "0-9";
    const page = parseInt(req.query.page as string) || 1;
    try {
      const data = await scraper.getAZList(sort as any, page);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch A-Z list" });
    }
  });

  // Airing schedule for a date
  app.get("/api/schedule", async (req, res) => {
    const date = req.query.date as string;
    const tzOffset = parseInt(req.query.tzOffset as string) || 0;
    if (!date) return res.status(400).json({ message: "date is required (YYYY-MM-DD)" });
    try {
      const data = await scraper.getEstimatedSchedule(date, tzOffset);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch schedule" });
    }
  });

  return httpServer;
}
