import { NextResponse } from 'next/server';

// Access global orchestrator
declare global {
  var orchestrator: any;
  var isRunning: boolean;
}

export async function GET() {
  if (!global.orchestrator) {
    return NextResponse.json({
      cycles: [],
      leaderboard: [],
      currentCycle: 0
    });
  }

  const history = global.orchestrator.getHistory();
  const leaderboard = global.orchestrator.getLeaderboard();

  const cycles = history.map((cycle: any) => ({
    cycleNumber: cycle.cycleNumber,
    timestamp: cycle.timestamp,
    winnerName: cycle.decision.winner.agentName,
    winnerReasoning: cycle.decision.reasoning,
    metricsAfter: cycle.metricsAfterApply
  }));

  return NextResponse.json({
    cycles,
    leaderboard,
    currentCycle: history.length
  });
}
