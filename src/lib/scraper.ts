import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs";
import path from "path";

const BASE_URL = "https://omniscient-readers-viewpoint.fandom.com";
const CACHE_DIR = path.join(process.cwd(), "data");
const CACHE_FILE = path.join(CACHE_DIR, "scrape_cache.json");
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface WikiItem {
  name: string;
  url: string;
  category: string;
  slug: string;
}

export interface WikiPageDetails {
  title: string;
  description: string;
  image?: string;
  attributes: Record<string, string>;
  content: string[];
}

export interface NavCategory {
  title: string;
  subcategories: string[];
}

async function fetchCategoryItems(
  categoryName: string,
  relativeUrl: string
): Promise<WikiItem[]> {
  try {
    let targetUrl = relativeUrl;

    // Fix URL construction logic to avoid double prefixes
    if (!targetUrl.startsWith("/wiki/")) {
      if (targetUrl.startsWith("Category:")) {
        // If it already has Category:, just prepend /wiki/
        targetUrl = `/wiki/${targetUrl}`;
      } else {
        // Otherwise interpret as a simple name needing Category prefix
        targetUrl = `/wiki/Category:${targetUrl}`;
      }
    }

    // Special manual overrides for weird wiki pages if needed
    if (relativeUrl === "Stigma") targetUrl = "/wiki/Category:Stigmas";
    if (relativeUrl === "Skill") targetUrl = "/wiki/Category:Skills";
    if (relativeUrl === "Story") targetUrl = "/wiki/Category:Stories";

    const { data } = await axios.get(`${BASE_URL}${targetUrl}`);
    const $ = cheerio.load(data);
    const items: WikiItem[] = [];

    // Strategy 1: Category page members (Standard Fandom)
    $(".category-page__member-link").each((_, element) => {
      const name = $(element).text().trim();
      const href = $(element).attr("href");
      if (name && href && !href.includes("Category:")) {
        const slug = href.replace("/wiki/", "");
        items.push({
          name,
          url: `${BASE_URL}${href}`,
          category: categoryName,
          slug,
        });
      }
    });

    // Strategy 2: If no category members found, try list scraping (for non-category pages)
    if (items.length === 0) {
      $("#mw-content-text li a").each((_, element) => {
        const name = $(element).text().trim();
        const href = $(element).attr("href");
        if (
          name &&
          href &&
          href.startsWith("/wiki/") &&
          !href.includes("Category:") &&
          !href.includes("Special:") &&
          !href.includes("File:")
        ) {
          const slug = href.replace("/wiki/", "");
          items.push({
            name,
            url: `${BASE_URL}${href}`,
            category: categoryName,
            slug,
          });
        }
      });
    }

    return Array.from(new Map(items.map((item) => [item.name, item])).values());
  } catch (error) {
    console.error(
      `Error scraping category ${categoryName} at ${relativeUrl}:`,
      error
    );
    return [];
  }
}

export async function scrapeData() {
  // Check cache first
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const fileStats = fs.statSync(CACHE_FILE);
      const now = new Date().getTime();
      if (now - fileStats.mtimeMs < CACHE_DURATION_MS) {
        console.log("Serving from cache");
        const cachedData = fs.readFileSync(CACHE_FILE, "utf-8");
        return JSON.parse(cachedData);
      }
    }
  } catch (e) {
    console.error("Cache read error", e);
  }

  console.log("Scraping fresh data...");
  // 1. Characters
  const charSubcats = [
    "Incarnations",
    "Constellations",
    "Dokkaebis",
    "Demons",
    "Outer Gods",
    "Kim Dokja's Company",
  ];
  const charactersData: Record<string, WikiItem[]> = {};

  await Promise.all(
    charSubcats.map(async (cat) => {
      let url = cat;
      if (cat === "Kim Dokja's Company") url = "Category:Kim_Dokja's_Company";

      const items = await fetchCategoryItems(cat, url);
      if (items.length > 0) charactersData[cat] = items;
    })
  );

  // 2. World
  const worldSubcats = ["Locations", "Objects", "Stigma", "Skill", "Story"];
  const worldData: Record<string, WikiItem[]> = {};

  await Promise.all(
    worldSubcats.map(async (cat) => {
      const items = await fetchCategoryItems(cat, cat);
      if (items.length > 0) worldData[cat] = items;
    })
  );

  // 3. Scenarios
  const scenariosData: Record<string, WikiItem[]> = {};
  const mainScen = await fetchCategoryItems(
    "Main Scenarios",
    "Category:Main_Scenarios"
  );
  const subScen = await fetchCategoryItems(
    "Sub Scenarios",
    "Category:Sub_Scenarios"
  );
  const allScen = await fetchCategoryItems(
    "All Scenarios",
    "Category:Scenarios"
  );

  if (mainScen.length) scenariosData["Main Scenarios"] = mainScen;
  if (subScen.length) scenariosData["Sub Scenarios"] = subScen;
  if (allScen.length) scenariosData["All"] = allScen;

  const finalData = {
    characters: charactersData,
    world: worldData,
    scenarios: scenariosData,
  };

  // Write to cache
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    fs.writeFileSync(CACHE_FILE, JSON.stringify(finalData, null, 2));
  } catch (e) {
    console.error("Failed to write to cache", e);
  }

  return finalData;
}

export async function scrapePageDetails(
  slug: string
): Promise<WikiPageDetails | null> {
  const DETAIL_CACHE_FILE = path.join(
    CACHE_DIR,
    `detail_${slug.replace(/[^a-zA-Z0-9]/g, "_")}.json`
  );

  // Check Detail Cache
  try {
    if (fs.existsSync(DETAIL_CACHE_FILE)) {
      const stats = fs.statSync(DETAIL_CACHE_FILE);
      if (new Date().getTime() - stats.mtimeMs < CACHE_DURATION_MS) {
        return JSON.parse(fs.readFileSync(DETAIL_CACHE_FILE, "utf-8"));
      }
    }
  } catch (e) {}

  try {
    const url = `${BASE_URL}/wiki/${slug}`;
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);

    const title = $("#firstHeading").text().trim().replace(" (page)", "");
    let image = $(".portable-infobox .pi-image-thumbnail").attr("src");
    if (!image) {
      image = $(".thumbimage").first().attr("src");
    }

    let description = "";
    $("#mw-content-text > div.mw-parser-output > p").each((i, el) => {
      if (description.length > 500) return false;
      const text = $(el).text().trim();
      if (text) {
        description += text + "\n\n";
      }
    });

    const attributes: Record<string, string> = {};
    $(".portable-infobox .pi-data").each((_, el) => {
      const label = $(el).find(".pi-data-label").text().trim();
      const value = $(el).find(".pi-data-value").text().trim();
      if (label && value) {
        attributes[label] = value;
      }
    });

    const result = {
      title,
      description: description.trim(),
      image,
      attributes,
      content: [],
    };

    // Save cache
    try {
      if (!fs.existsSync(CACHE_DIR))
        fs.mkdirSync(CACHE_DIR, { recursive: true });
      fs.writeFileSync(DETAIL_CACHE_FILE, JSON.stringify(result, null, 2));
    } catch (e) {}

    return result;
  } catch (error) {
    console.error(`Error scraping page ${slug}:`, error);
    return null;
  }
}
