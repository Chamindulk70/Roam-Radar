/**
 * Agent Class initializations for PathFinder Ceylon in Anti-Gravity paradigm.
 */
import { fetchWithFallback } from './cache.js';

// Helper for structural delays (respecting Free Tier RPM Limits)
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 🗺️ PlanningAgent
 * Role: Baseline itinerary engine.
 */
export class PlanningAgent {
  constructor() {
    this.name = "PlanningAgent";
    this.systemInstructions = `
      You are the Baseline Itinerary Engine for PathFinder Ceylon.
      Your goal is to process traveler constraints and generate a baseline trip sequence in Sri Lanka.
      Nuances to account for:
      - Monsoon windows (South-West: May to Sept, North-East: Dec to Feb).
      - Cultural / religious rules (e.g., temple dress codes requiring shoulders and knees covered).
      - Realistic Sri Lankan transit speeds (e.g., Kandy to Ella train takes ~6-7 hours, mountain roads are slow).
    `;
    this.tools = {
      calculateTransitTime: (from, to) => {
        const routes = {
          "Colombo-Kandy": 3.5,
          "Kandy-Ella": 6.5,
          "Ella-Galle": 5.0,
          "Colombo-Galle": 2.0
        };
        return routes[`${from}-${to}`] || routes[`${to}-${from}`] || 4.0;
      }
    };
  }

  async run(state, constraints) {
    state.log(this.name, "Initializing baseline itinerary generation...");
    state.systemStatus = "PLANNING";
    await delay(1200); // Rate Limit Buffer

    // Generate baseline itinerary
    const itinerary = [
      {
        day: 1,
        location: "Colombo",
        activity: "Explore Galle Face Green and independent cafes.",
        transit: "None"
      },
      {
        day: 2,
        location: "Kandy",
        activity: "Visit the Sacred Temple of the Tooth Relic.",
        transit: `Train from Colombo to Kandy (~${this.tools.calculateTransitTime("Colombo", "Kandy")}h). Note: Wear white temple dress, shoulders and knees covered.`
      },
      {
        day: 3,
        location: "Ella",
        activity: "Hike Little Adam's Peak & visit Nine Arch Bridge.",
        transit: `Scenic train ride from Kandy to Ella (~${this.tools.calculateTransitTime("Kandy", "Ella")}h).`
      },
      {
        day: 4,
        location: "Galle",
        activity: "Relax at Galle Fort & view lighthouse.",
        transit: `Highway express bus or taxi (~${this.tools.calculateTransitTime("Ella", "Galle")}h).`
      }
    ];

    state.updateItinerary(itinerary);
    state.systemStatus = "OPTIMAL";
    state.log(this.name, "Baseline itinerary completed successfully.");
    return itinerary;
  }
}

/**
 * 👁️ MonitoringAgent
 * Role: System's background sentinel.
 */
export class MonitoringAgent {
  constructor() {
    this.name = "MonitoringAgent";
    this.systemInstructions = `
      You are the background sentinel scanning environment streams (Meteo APIs, DuckDuckGo search indexes).
      You continuously monitor active routes for unannounced strikes, heavy rain/landslides, and blockages.
      If a structural threat to the current itinerary is detected, you MUST immediately emit a system exception event.
    `;
    this.tools = {
      scanWeatherAPI: async (location, simulatedTimeout = false) => {
        // Safe retrieve with local fallback cache
        return await fetchWithFallback("weather", ["weather", location], simulatedTimeout);
      },
      scanNewsFeeds: async (query) => {
        // Simulating scanning DuckDuckGo / Local Sri Lankan news channels (Daily Mirror, Ada Derana)
        if (query.includes("strike") || query.includes("train")) {
          return { strikeDetected: true, message: "Unannounced Railway Union strike starting tomorrow." };
        }
        return { strikeDetected: false };
      }
    };
  }

  async check(state, triggerDisruptionType = null, simulatedTimeout = false) {
    state.log(this.name, "Scanning environment streams for Ceylon transit threats...");
    await delay(1000); // Rate Limit Buffer

    let exceptionEvent = null;

    if (triggerDisruptionType === "rain") {
      const weather = await this.tools.scanWeatherAPI("Ella", simulatedTimeout);
      if (weather.monsoonWarning || weather.condition.includes("Heavy Rain")) {
        exceptionEvent = {
          id: "DISR_RAIN_ELLA",
          type: "WEATHER_THREAT",
          location: "Ella",
          message: `Heavy Rain & landslide risk in Ella. Outdoor activities (Little Adam's Peak climb) restricted.`,
          severity: "CRITICAL"
        };
      }
    } else if (triggerDisruptionType === "strike") {
      const news = await this.tools.scanNewsFeeds("Sri Lanka railway train strike");
      if (news.strikeDetected) {
        exceptionEvent = {
          id: "DISR_STRIKE_KANDY_ELLA",
          type: "TRANSIT_STRIKE",
          location: "Kandy",
          message: news.message,
          severity: "HIGH"
        };
      }
    }

    if (exceptionEvent) {
      const isNew = state.addDisruption(exceptionEvent);
      if (isNew) {
        state.log(this.name, `[EXCEPTION EMITTED] Event ${exceptionEvent.id} broadcasted to network!`);
        return exceptionEvent;
      }
    } else {
      state.log(this.name, "No threats detected. Current itinerary is optimal.");
    }
    return null;
  }
}

/**
 * 🔄 ReplanningAgent
 * Role: Self-healing operational engine.
 */
export class ReplanningAgent {
  constructor() {
    this.name = "ReplanningAgent";
    this.systemInstructions = `
      You are the Self-healing Operational Engine for PathFinder Ceylon.
      You listen for structural exception alerts emitted by the MonitoringAgent.
      When triggered, you intercept the active itinerary state, analyze alternative transport modes 
      (like private express taxis or local highway buses) or indoor attractions, and hot-patch the state.
    `;
    this.tools = {
      resolveAlternativeTransit: (disruption) => {
        if (disruption.type === "TRANSIT_STRIKE") {
          return {
            replacementTransit: "Expressway Bus from Colombo/Kandy or Private Tourist AC Van",
            note: "Train system offline. Transitioned to highway route."
          };
        } else if (disruption.type === "WEATHER_THREAT") {
          return {
            replacementActivity: "Explore Dambulla Caves or Indoor Cooking Masterclass & Tea factory tour",
            note: "Heavy rain fallback triggered."
          };
        }
        return null;
      }
    };
  }

  async replan(state, disruption) {
    state.log(this.name, `Intercepted threat exception event: ${disruption.id}. Starting self-healing routine...`);
    state.systemStatus = "REPLANNING";
    await delay(1500); // Rate Limit Buffer / Re-planning delay

    const healingData = this.tools.resolveAlternativeTransit(disruption);
    if (!healingData) {
      state.log(this.name, "Failed to resolve alternative plans automatically. Manual action required.");
      state.systemStatus = "DEGRADED";
      return;
    }

    // Patch the itinerary state seamlessly
    const updatedItinerary = state.itinerary.map(item => {
      if (disruption.type === "TRANSIT_STRIKE" && item.location === "Kandy") {
        return {
          ...item,
          activity: `${item.activity} (Adjusted for train strike)`,
          transit: `Private AC Van / Local Highway Bus route 99 (via Badulla) - ${healingData.note}`
        };
      }
      if (disruption.type === "WEATHER_THREAT" && item.location === disruption.location) {
        return {
          ...item,
          activity: `${healingData.replacementActivity} (${healingData.note})`,
          transit: `${item.transit} (Caution: Slippery roads)`
        };
      }
      return item;
    });

    state.updateItinerary(updatedItinerary);
    state.systemStatus = "HEALED";
    state.log(this.name, `Self-healing successfully applied for ${disruption.id}. Traveler notified.`);
  }
}

/**
 * 🗣️ LanguageAgent
 * Role: Localized communication utility.
 */
export class LanguageAgent {
  constructor() {
    this.name = "LanguageAgent";
    this.systemInstructions = `
      You are the Localized Communication Utility.
      You batch translation vectors to minimize LLM API roundtrips (Free Tier compliance).
      You interpret signs, bus route boards, and translate English travel markers to Sinhala & Tamil.
    `;
    this.batchQueue = [];
    this.tools = {
      translateItem: (text) => {
        const dictionary = {
          "Colombo": { sinhala: "කොළඹ (Kolamba)", tamil: "கொழும்பு (Koḻumpu)" },
          "Kandy": { sinhala: "මහනුවර (Mahanuwara)", tamil: "கண்டி (Kaṇṭi)" },
          "Ella": { sinhala: "ඇල්ල (Ella)", tamil: "எல்ல (Ella)" },
          "Temple": { sinhala: "පන්සල (Pansala)", tamil: "கோவில் (Kōvil)" },
          "Train": { sinhala: "කෝච්චිය (Kōchchiya)", tamil: "புகையிரதம் (Pukaiyiratham)" },
          "Bus": { sinhala: "බස් එක (Bus eka)", tamil: "பேருந்து (Pērundu)" }
        };
        return dictionary[text] || { sinhala: `${text} (Sinhala Translation)`, tamil: `${text} (Tamil Translation)` };
      }
    };
  }

  // Add items to queue for batch translation processing (State Aggregation)
  queueTranslation(text, callback) {
    this.batchQueue.push({ text, callback });
  }

  async flushBatch(state) {
    if (this.batchQueue.length === 0) return;
    
    state.log(this.name, `Aggregating ${this.batchQueue.length} translation requests in batch vector...`);
    await delay(800); // Rate Limit Buffer

    const results = {};
    const items = [...this.batchQueue];
    this.batchQueue = [];

    items.forEach(item => {
      const translation = this.tools.translateItem(item.text);
      results[item.text] = translation;
      if (item.callback) item.callback(translation);
    });

    state.log(this.name, `Batch translation processed for: ${Object.keys(results).join(", ")}`);
    return results;
  }
}
