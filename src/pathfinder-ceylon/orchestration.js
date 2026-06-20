/**
 * Orchestration Graph for PathFinder Ceylon
 * Coordinates event streams, message passing, and self-healing triggers.
 */
import { AgenticState } from './state.js';
import { PlanningAgent, MonitoringAgent, ReplanningAgent, LanguageAgent } from './agents.js';

export class Orchestrator {
  constructor(initialProfile = {}) {
    this.state = new AgenticState(initialProfile);
    
    // Instantiate agents
    this.planningAgent = new PlanningAgent();
    this.monitoringAgent = new MonitoringAgent();
    this.replanningAgent = new ReplanningAgent();
    this.languageAgent = new LanguageAgent();

    // Event bus to track active handlers
    this.eventHandlers = {
      "DISRUPTION_DETECTED": [
        async (disruption) => {
          // Trigger the ReplanningAgent self-healing routine
          await this.replanningAgent.replan(this.state, disruption);
        }
      ]
    };
  }

  // Register extra custom listeners
  on(event, handler) {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  // Trigger system events across the agent network topology
  async emit(event, data) {
    this.state.log("Orchestrator", `Event Emitted: ${event}`);
    const handlers = this.eventHandlers[event] || [];
    for (const handler of handlers) {
      try {
        await handler(data);
      } catch (err) {
        this.state.log("Orchestrator", `Error in handler for ${event}: ${err.message}`);
      }
    }
  }

  /**
   * Pipeline 1: Initialize baseline plan
   */
  async initializePlan() {
    await this.planningAgent.run(this.state);
    
    // Queue translation for main travel destinations as a batch example
    this.languageAgent.queueTranslation("Colombo");
    this.languageAgent.queueTranslation("Kandy");
    this.languageAgent.queueTranslation("Ella");
    this.languageAgent.queueTranslation("Temple");
    
    // Flush batch translations
    await this.languageAgent.flushBatch(this.state);
  }

  /**
   * Pipeline 2: Trigger Monitoring Sweep
   */
  async runMonitoringCheck(type, simulatedTimeout = false) {
    const disruption = await this.monitoringAgent.check(this.state, type, simulatedTimeout);
    if (disruption) {
      // Broadcast the exception event across the network graph
      await this.emit("DISRUPTION_DETECTED", disruption);
    }
  }
}
