/**
 * Campaign Simulator
 * Generates realistic ad campaign data and applies strategy changes
 */

export interface CampaignMetrics {
  timestamp: number;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  ctr: number;        // Click-through rate (%)
  cpc: number;        // Cost per click ($)
  cpa: number;        // Cost per acquisition ($)
  roas: number;       // Return on ad spend (x)
  revenue: number;    // Total revenue ($)
}

export interface CampaignState {
  id: string;
  name: string;
  budget: number;
  channels: {
    name: string;
    allocation: number;  // % of budget
    performance: number; // 0-1 multiplier
  }[];
  audience: {
    demographics: string[];
    performance: number; // 0-1 multiplier
  };
  creative: {
    variant: string;
    performance: number; // 0-1 multiplier
  };
  bidStrategy: 'CPM' | 'CPC' | 'CPA';
  schedule: {
    peakHours: number[]; // Hours of day (0-23)
    performance: number; // 0-1 multiplier
  };
  metrics: CampaignMetrics[];
}

export class CampaignSimulator {
  private state: CampaignState;
  private baseImpressions = 100000;
  private baseCTR = 2.5; // %
  private baseConversionRate = 3.0; // %
  private avgOrderValue = 50; // $

  constructor(initialState?: Partial<CampaignState>) {
    this.state = {
      id: initialState?.id || `campaign-${Date.now()}`,
      name: initialState?.name || 'Test Campaign',
      budget: initialState?.budget || 10000,
      channels: initialState?.channels || [
        { name: 'Facebook', allocation: 40, performance: 1.0 },
        { name: 'Google', allocation: 35, performance: 1.0 },
        { name: 'Instagram', allocation: 25, performance: 1.0 }
      ],
      audience: initialState?.audience || {
        demographics: ['25-34', 'Tech-savvy', 'Urban'],
        performance: 1.0
      },
      creative: initialState?.creative || {
        variant: 'A',
        performance: 1.0
      },
      bidStrategy: initialState?.bidStrategy || 'CPC',
      schedule: initialState?.schedule || {
        peakHours: [9, 10, 11, 18, 19, 20],
        performance: 1.0
      },
      metrics: []
    };
  }

  /**
   * Generate next set of metrics based on current state
   */
  tick(): CampaignMetrics {
    // Calculate performance multipliers
    const channelMultiplier = this.state.channels.reduce(
      (sum, ch) => sum + (ch.allocation / 100) * ch.performance,
      0
    );
    const audienceMultiplier = this.state.audience.performance;
    const creativeMultiplier = this.state.creative.performance;
    const scheduleMultiplier = this.state.schedule.performance;

    const totalMultiplier = 
      channelMultiplier * 
      audienceMultiplier * 
      creativeMultiplier * 
      scheduleMultiplier;

    // Add some randomness (±15%)
    const randomness = 0.85 + Math.random() * 0.3;

    // Calculate metrics
    const impressions = Math.round(this.baseImpressions * totalMultiplier * randomness);
    const ctr = this.baseCTR * totalMultiplier * randomness;
    const clicks = Math.round(impressions * (ctr / 100));
    const conversionRate = this.baseConversionRate * totalMultiplier * randomness;
    const conversions = Math.round(clicks * (conversionRate / 100));
    
    // Calculate costs based on bid strategy
    let cpc: number;
    switch (this.state.bidStrategy) {
      case 'CPM':
        cpc = (this.state.budget / impressions) * 1000 / (ctr / 100);
        break;
      case 'CPC':
        cpc = 0.50 / totalMultiplier; // Better performance = lower CPC
        break;
      case 'CPA':
        cpc = (0.50 / totalMultiplier) * 0.8; // CPA bidding is more efficient
        break;
    }

    const spend = clicks * cpc;
    const cpa = conversions > 0 ? spend / conversions : 0;
    const revenue = conversions * this.avgOrderValue;
    const roas = spend > 0 ? revenue / spend : 0;

    const metrics: CampaignMetrics = {
      timestamp: Date.now(),
      impressions,
      clicks,
      conversions,
      spend: Number(spend.toFixed(2)),
      ctr: Number(ctr.toFixed(2)),
      cpc: Number(cpc.toFixed(2)),
      cpa: Number(cpa.toFixed(2)),
      roas: Number(roas.toFixed(2)),
      revenue: Number(revenue.toFixed(2))
    };

    this.state.metrics.push(metrics);
    return metrics;
  }

  /**
   * Apply a strategy change to the campaign
   */
  applyStrategy(strategy: Partial<CampaignState>): void {
    if (strategy.channels) {
      this.state.channels = strategy.channels;
    }
    if (strategy.audience) {
      this.state.audience = strategy.audience;
    }
    if (strategy.creative) {
      this.state.creative = strategy.creative;
    }
    if (strategy.bidStrategy) {
      this.state.bidStrategy = strategy.bidStrategy;
    }
    if (strategy.schedule) {
      this.state.schedule = strategy.schedule;
    }
  }

  getState(): CampaignState {
    return { ...this.state };
  }

  getLatestMetrics(): CampaignMetrics | null {
    return this.state.metrics.length > 0 
      ? this.state.metrics[this.state.metrics.length - 1]
      : null;
  }

  getMetricsHistory(limit = 10): CampaignMetrics[] {
    return this.state.metrics.slice(-limit);
  }
}
