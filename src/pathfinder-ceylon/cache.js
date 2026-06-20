/**
 * Local Fallback Cache for Ceylon Travel Data
 * Provides offline data to degrade gracefully if APIs time out.
 */
export const LOCAL_FALLBACK_CACHE = {
  weather: {
    Colombo: { temperature: 28, condition: "Partly Cloudy", monsoonWarning: false },
    Kandy: { temperature: 24, condition: "Light Rain", monsoonWarning: false },
    Ella: { temperature: 21, condition: "Heavy Rain / Mist", monsoonWarning: true },
    Galle: { temperature: 29, condition: "Sunny", monsoonWarning: false },
    Sigiriya: { temperature: 30, condition: "Sunny", monsoonWarning: false }
  },
  
  templeRules: {
    dressCode: "Wear clothing covering shoulders and knees. White or light-colored attire is highly recommended.",
    footwear: "Remove shoes and hats before entering temple grounds.",
    respect: "Do not pose with your back turned to Buddha statues for photographs."
  },
  
  alternativeTransit: {
    trainStrike: {
      Colombo_to_Kandy: "Intercity AC Expressway Bus (Bastion Mawatha Station)",
      Kandy_to_Ella: "Private taxi or local bus route 99 (via Badulla)"
    },
    heavyRain: {
      Ella_hiking: "Indoor cooking masterclass or Spice Garden tour in Ella town",
      Sigiriya_climb: "Explore Dambulla Cave Temple (sheltered)"
    }
  }
};

/**
 * Fetch with fallback support.
 * If fetch fails or times out, returns data from local cache.
 */
export async function fetchWithFallback(key, fallbackPath, simulatedTimeout = false) {
  if (simulatedTimeout) {
    console.warn(`[Fail-Safe Cache] Live fetch timed out. Falling back to cached data.`);
    return getCachedValue(fallbackPath);
  }
  
  try {
    // In real app, make live fetch request here
    // For simulation, we return the cache directly as a mock successful fetch
    return getCachedValue(fallbackPath);
  } catch (error) {
    console.error(`[Fail-Safe Cache] Live fetch failed: ${error.message}. Degrading to cache.`);
    return getCachedValue(fallbackPath);
  }
}

function getCachedValue(path) {
  return path.reduce((obj, key) => (obj && obj[key] !== 'undefined') ? obj[key] : null, LOCAL_FALLBACK_CACHE);
}
