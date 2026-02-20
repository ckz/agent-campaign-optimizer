/**
 * Orchestrator
 * Coordinates agents, decision engine, and campaign simulator
 */

import { CampaignSimulator, CampaignMetrics } from './simulator';
import {
  StrategyAgent,
  BudgetOptimizerAgent,
  AudienceTargeterAgent,
  CreativeSwapperAgent,
  BidStrategistAgent,
  ScheduleOptimizerAgent,
  StrategyProposal
} from './agents';
import { DecisionEngine, DecisionResult } from './decision';

export interface CycleResult {
  cycleNumber: number;
  timestamp: number;
  proposals: StrategyProposal[];
  decision: DecisionResult;
  metricsBeforeApply: CampaignMetrics;
  metricsAfterApply: CampaignMetrics;
}

export class Orchestrator {
  private simulator: CampaignSimulator;
  private agents: StrategyAgent[];
  private decisionEngine: DecisionEngine;
  private cycleHistory: CycleResult[] = [];
  private cycleNumber = 0;

  constructor() {
    this.simulator = new CampaignSimulator();
    this.agents = [
      new BudgetOptimizerAgent(),
      new AudienceTargeterAgent(),
      new CreativeSwapperAgent(),
      new BidStrategistAgent(),
      new ScheduleOptimizerAgent()
    ];
    this.decisionEngine = new DecisionEngine();

    // Initialize with first metrics
    this.simulator.tick();
  }

  /**
   * Run one optimization cycle
   */
  async runCycle(): Promise<CycleResult> {
    this.cycleNumber++;

    // 1. Get current state and metrics
    const currentState = this.simulator.getState();
    const recentMetrics = this.simulator.getMetricsHistory(5);
    const metricsBeforeApply = this.simulator.getLatestMetrics()!;

    // 2. Get proposals from all agents
    const proposals = this.agents.map(agent =>
      agent.propose(currentState, recentMetrics)
    );

    // 3. Claude decides which proposal to use
    const decision = await this.decisionEngine.evaluate(proposals, metricsBeforeApply);

    // 4. Apply winning strategy
    this.simulator.applyStrategy(decision.winner.strategy);

    // 5. Generate new metrics after strategy application
    const metricsAfterApply = this.simulator.tick();

    // 6. Record cycle result
    const result: CycleResult = {
      cycleNumber: this.cycleNumber,
      timestamp: Date.now(),
      proposals,
      decision,
      metricsBeforeApply,
      metricsAfterApply
    };

    this.cycleHistory.push(result);

    return result;
  }

  /**
   * Get cycle history
   */
  getHistory(limit?: number): CycleResult[] {
    return limit ? this.cycleHistory.slice(-limit) : this.cycleHistory;
  }

  /**
   * Get current campaign state
   */
  getCampaignState() {
    return this.simulator.getState();
  }

  /**
   * Get agent leaderboard (who's winning most often?)
   */
  getLeaderboard(): { agentName: string; wins: number; avgImprovement: number }[] {
    const stats = new Map<string, { wins: number; improvements: number[] }>();

    this.cycleHistory.forEach(cycle => {
      const agentName = cycle.decision.winner.agentName;
      
      if (!stats.has(agentName)) {
        stats.set(agentName, { wins: 0, improvements: [] });
      }

      const agentStats = stats.get(agentName)!;
      agentStats.wins++;

      // Calculate improvement
      const before = cycle.metricsBeforeApply.roas;
      const after = cycle.metricsAfterApply.roas;
      const improvement = before > 0 ? ((after - before) / before) * 100 : 0;
      agentStats.improvements.push(improvement);
    });

    return Array.from(stats.entries())
      .map(([agentName, data]) => ({
        agentName,
        wins: data.wins,
        avgImprovement: data.improvements.reduce((a, b) => a + b, 0) / data.improvements.length
      }))
      .sort((a, b) => b.wins - a.wins);
  }
}
