/**
 * Decision Engine
 * Uses Claude to evaluate agent proposals and select winner
 */

import Anthropic from '@anthropic-ai/sdk';
import { StrategyProposal } from './agents';
import { CampaignMetrics } from './simulator';

export interface DecisionResult {
  winner: StrategyProposal;
  reasoning: string;
  confidence: number;
  timestamp: number;
}

export class DecisionEngine {
  private anthropic: Anthropic;
  private model = 'claude-sonnet-4-20250514';

  constructor(apiKey?: string) {
    this.anthropic = new Anthropic({
      apiKey: apiKey || process.env.ANTHROPIC_API_KEY
    });
  }

  /**
   * Evaluate all proposals and pick the best one
   */
  async evaluate(
    proposals: StrategyProposal[],
    currentMetrics: CampaignMetrics
  ): Promise<DecisionResult> {
    const prompt = this.buildPrompt(proposals, currentMetrics);

    const message = await this.anthropic.messages.create({
      model: this.model,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const response = message.content[0];
    if (response.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Parse Claude's decision
    const decision = this.parseDecision(response.text, proposals);

    return {
      winner: decision.winner,
      reasoning: decision.reasoning,
      confidence: decision.confidence,
      timestamp: Date.now()
    };
  }

  private buildPrompt(proposals: StrategyProposal[], currentMetrics: CampaignMetrics): string {
    return `You are evaluating advertising campaign optimization proposals from multiple AI agents.

**Current Campaign Performance:**
- ROAS: ${currentMetrics.roas}x
- CTR: ${currentMetrics.ctr}%
- CPA: $${currentMetrics.cpa}
- Conversions: ${currentMetrics.conversions}
- Spend: $${currentMetrics.spend}

**Agent Proposals:**

${proposals.map((p, i) => `
${i + 1}. **${p.agentName}**
   - Strategy: ${p.reasoning}
   - Expected improvement: ${p.expectedImprovement.metric.toUpperCase()} from ${p.expectedImprovement.currentValue.toFixed(2)} to ${p.expectedImprovement.expectedValue.toFixed(2)}
   - Confidence: ${(p.expectedImprovement.confidence * 100).toFixed(0)}%
`).join('\n')}

**Your Task:**
Evaluate each proposal and select the ONE that is most likely to improve campaign performance. Consider:
1. Expected impact magnitude
2. Agent confidence level
3. Risk vs reward
4. Current campaign needs (what metric needs improvement most?)

**Response Format (JSON only):**
{
  "winner": "${proposals[0].agentName}",
  "reasoning": "Brief explanation of why this proposal is best",
  "confidence": 0.85
}

Only respond with the JSON object, nothing else.`;
  }

  private parseDecision(
    response: string,
    proposals: StrategyProposal[]
  ): { winner: StrategyProposal; reasoning: string; confidence: number } {
    try {
      // Extract JSON from response (handle potential markdown wrapping)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Find matching proposal
      const winner = proposals.find(p => p.agentName === parsed.winner);
      if (!winner) {
        throw new Error(`Winner "${parsed.winner}" not found in proposals`);
      }

      return {
        winner,
        reasoning: parsed.reasoning || 'No reasoning provided',
        confidence: parsed.confidence || 0.5
      };
    } catch (error) {
      // Fallback: pick highest confidence proposal
      console.error('Failed to parse Claude decision:', error);
      const fallback = proposals.reduce((best, current) =>
        current.expectedImprovement.confidence > best.expectedImprovement.confidence
          ? current
          : best
      );

      return {
        winner: fallback,
        reasoning: 'Fallback: Selected highest confidence proposal',
        confidence: fallback.expectedImprovement.confidence
      };
    }
  }
}
