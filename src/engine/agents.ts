/**
 * Agent Framework
 * Base class for strategy agents and implementations
 */

import { CampaignState, CampaignMetrics } from './simulator';

export interface StrategyProposal {
  agentName: string;
  strategy: Partial<CampaignState>;
  reasoning: string;
  expectedImprovement: {
    metric: 'roas' | 'ctr' | 'cpa' | 'conversions';
    currentValue: number;
    expectedValue: number;
    confidence: number; // 0-1
  };
}

export abstract class StrategyAgent {
  constructor(public name: string) {}

  /**
   * Analyze campaign and propose a strategy
   */
  abstract propose(
    currentState: CampaignState,
    recentMetrics: CampaignMetrics[]
  ): StrategyProposal;

  /**
   * Calculate trend from recent metrics
   */
  protected calculateTrend(
    metrics: CampaignMetrics[],
    key: keyof CampaignMetrics
  ): number {
    if (metrics.length < 2) return 0;
    
    const recent = metrics.slice(-3);
    const values = recent.map(m => m[key] as number);
    const first = values[0];
    const last = values[values.length - 1];
    
    return first !== 0 ? ((last - first) / first) * 100 : 0;
  }

  /**
   * Get average of a metric
   */
  protected getAverage(
    metrics: CampaignMetrics[],
    key: keyof CampaignMetrics
  ): number {
    if (metrics.length === 0) return 0;
    const sum = metrics.reduce((acc, m) => acc + (m[key] as number), 0);
    return sum / metrics.length;
  }
}

/**
 * Budget Optimizer Agent
 * Reallocates spend across channels based on performance
 */
export class BudgetOptimizerAgent extends StrategyAgent {
  constructor() {
    super('Budget Optimizer');
  }

  propose(currentState: CampaignState, recentMetrics: CampaignMetrics[]): StrategyProposal {
    const currentROAS = recentMetrics.length > 0 
      ? recentMetrics[recentMetrics.length - 1].roas 
      : 0;

    // Simple strategy: boost best performing channel by 10%, reduce worst by 10%
    const channels = [...currentState.channels].sort((a, b) => b.performance - a.performance);
    const best = channels[0];
    const worst = channels[channels.length - 1];

    const newChannels = currentState.channels.map(ch => {
      if (ch.name === best.name) {
        return { ...ch, allocation: Math.min(ch.allocation + 10, 60) };
      }
      if (ch.name === worst.name) {
        return { ...ch, allocation: Math.max(ch.allocation - 10, 15) };
      }
      return ch;
    });

    // Normalize allocations to sum to 100%
    const total = newChannels.reduce((sum, ch) => sum + ch.allocation, 0);
    const normalized = newChannels.map(ch => ({
      ...ch,
      allocation: Number(((ch.allocation / total) * 100).toFixed(1))
    }));

    return {
      agentName: this.name,
      strategy: {
        channels: normalized
      },
      reasoning: `Reallocating budget: boosting ${best.name} (best performer), reducing ${worst.name} (underperformer)`,
      expectedImprovement: {
        metric: 'roas',
        currentValue: currentROAS,
        expectedValue: currentROAS * 1.15,
        confidence: 0.7
      }
    };
  }
}

/**
 * Audience Targeter Agent
 * Refines demographic targeting
 */
export class AudienceTargeterAgent extends StrategyAgent {
  private audienceVariants = [
    { demographics: ['18-24', 'Students', 'Urban'], performance: 1.1 },
    { demographics: ['25-34', 'Tech-savvy', 'Urban'], performance: 1.15 },
    { demographics: ['35-44', 'Professionals', 'Suburban'], performance: 1.05 },
    { demographics: ['45-54', 'High-income', 'Urban'], performance: 1.12 }
  ];

  constructor() {
    super('Audience Targeter');
  }

  propose(currentState: CampaignState, recentMetrics: CampaignMetrics[]): StrategyProposal {
    const currentROAS = recentMetrics.length > 0 
      ? recentMetrics[recentMetrics.length - 1].roas 
      : 0;

    // Pick a different audience variant
    const currentDemographics = currentState.audience.demographics.join(',');
    const newAudience = this.audienceVariants.find(
      v => v.demographics.join(',') !== currentDemographics
    ) || this.audienceVariants[0];

    return {
      agentName: this.name,
      strategy: {
        audience: newAudience
      },
      reasoning: `Shifting to ${newAudience.demographics.join(', ')} demographic for better engagement`,
      expectedImprovement: {
        metric: 'ctr',
        currentValue: this.getAverage(recentMetrics, 'ctr'),
        expectedValue: this.getAverage(recentMetrics, 'ctr') * 1.2,
        confidence: 0.65
      }
    };
  }
}

/**
 * Creative Swapper Agent
 * Tests different ad creatives
 */
export class CreativeSwapperAgent extends StrategyAgent {
  private creatives = [
    { variant: 'A', performance: 1.0 },
    { variant: 'B', performance: 1.15 },
    { variant: 'C', performance: 1.08 },
    { variant: 'D', performance: 1.12 }
  ];

  constructor() {
    super('Creative Swapper');
  }

  propose(currentState: CampaignState, recentMetrics: CampaignMetrics[]): StrategyProposal {
    const currentVariant = currentState.creative.variant;
    const currentCTR = this.getAverage(recentMetrics, 'ctr');

    // Pick next creative variant
    const currentIndex = this.creatives.findIndex(c => c.variant === currentVariant);
    const nextCreative = this.creatives[(currentIndex + 1) % this.creatives.length];

    return {
      agentName: this.name,
      strategy: {
        creative: nextCreative
      },
      reasoning: `Testing creative variant ${nextCreative.variant} for fresher engagement`,
      expectedImprovement: {
        metric: 'ctr',
        currentValue: currentCTR,
        expectedValue: currentCTR * 1.12,
        confidence: 0.6
      }
    };
  }
}

/**
 * Bid Strategist Agent
 * Adjusts bidding strategy
 */
export class BidStrategistAgent extends StrategyAgent {
  constructor() {
    super('Bid Strategist');
  }

  propose(currentState: CampaignState, recentMetrics: CampaignMetrics[]): StrategyProposal {
    const currentCPA = this.getAverage(recentMetrics, 'cpa');
    const currentStrategy = currentState.bidStrategy;

    // Cycle through strategies
    const strategies: Array<CampaignState['bidStrategy']> = ['CPC', 'CPM', 'CPA'];
    const currentIndex = strategies.indexOf(currentStrategy);
    const nextStrategy = strategies[(currentIndex + 1) % strategies.length];

    return {
      agentName: this.name,
      strategy: {
        bidStrategy: nextStrategy
      },
      reasoning: `Switching to ${nextStrategy} bidding for better cost efficiency`,
      expectedImprovement: {
        metric: 'cpa',
        currentValue: currentCPA,
        expectedValue: currentCPA * 0.9,
        confidence: 0.75
      }
    };
  }
}

/**
 * Schedule Optimizer Agent
 * Adjusts ad delivery timing
 */
export class ScheduleOptimizerAgent extends StrategyAgent {
  private scheduleVariants = [
    { peakHours: [9, 10, 11, 18, 19, 20], performance: 1.0 }, // Morning + Evening
    { peakHours: [12, 13, 14, 15, 16], performance: 1.05 },   // Afternoon
    { peakHours: [18, 19, 20, 21, 22], performance: 1.08 },   // Evening
    { peakHours: [6, 7, 8, 9, 10], performance: 0.95 }        // Early Morning
  ];

  constructor() {
    super('Schedule Optimizer');
  }

  propose(currentState: CampaignState, recentMetrics: CampaignMetrics[]): StrategyProposal {
    const currentConversions = this.getAverage(recentMetrics, 'conversions');
    const currentHours = currentState.schedule.peakHours.join(',');
    
    // Pick different schedule
    const newSchedule = this.scheduleVariants.find(
      s => s.peakHours.join(',') !== currentHours
    ) || this.scheduleVariants[0];

    return {
      agentName: this.name,
      strategy: {
        schedule: newSchedule
      },
      reasoning: `Shifting ad delivery to hours ${newSchedule.peakHours.join(', ')} for peak engagement`,
      expectedImprovement: {
        metric: 'conversions',
        currentValue: currentConversions,
        expectedValue: currentConversions * 1.1,
        confidence: 0.68
      }
    };
  }
}
