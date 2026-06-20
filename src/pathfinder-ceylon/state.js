/**
 * Shared Agentic State for PathFinder Ceylon
 * Tracks itinerary, active constraints, environment logs, and agent statuses.
 */
export class AgenticState {
  constructor(initialProfile = {}) {
    this.profile = {
      name: initialProfile.name || "Solo Traveler",
      constraints: {
        budget: initialProfile.budget || "moderate",
        interests: initialProfile.interests || ["nature", "culture"],
        respectRules: true, // e.g. temple clothing guidelines
        ...initialProfile.constraints
      }
    };
    
    // Active itinerary profile
    this.itinerary = [];
    
    // Live contextual markers
    this.currentLocation = "Colombo";
    this.currentWeather = null;
    this.activeDisruptions = [];
    
    // Network states
    this.systemStatus = "IDLE"; // IDLE, OPTIMAL, DISRUPTED, REPLANNING, HEALED
    this.logs = [];
    this.lastUpdated = new Date().toISOString();
  }

  updateItinerary(newItinerary) {
    this.itinerary = newItinerary;
    this.log("PlanningAgent", "Itinerary generated/updated successfully.");
    this.lastUpdated = new Date().toISOString();
  }

  addDisruption(disruption) {
    if (!this.activeDisruptions.some(d => d.id === disruption.id)) {
      this.activeDisruptions.push(disruption);
      this.systemStatus = "DISRUPTED";
      this.log("MonitoringAgent", `Disruption detected: ${disruption.message}`);
      this.lastUpdated = new Date().toISOString();
      return true;
    }
    return false;
  }

  clearDisruptions() {
    this.activeDisruptions = [];
    this.systemStatus = "OPTIMAL";
    this.lastUpdated = new Date().toISOString();
  }

  log(agentName, message) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      agent: agentName,
      message: message
    };
    this.logs.push(logEntry);
    console.log(`[${logEntry.timestamp}] [${agentName}] ${message}`);
  }
}
