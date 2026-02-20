import { NextResponse } from 'next/server';
import { Orchestrator } from '@/engine/orchestrator';

// Global orchestrator instance (in production, use proper state management)
let orchestrator: Orchestrator | null = null;
let isRunning = false;
let cycleInterval: NodeJS.Timeout | null = null;

export async function POST() {
  if (isRunning) {
    return NextResponse.json({ success: false, message: 'Already running' });
  }

  // Initialize orchestrator
  orchestrator = new Orchestrator();
  isRunning = true;

  // Start cycle loop (every 5 seconds for demo)
  cycleInterval = setInterval(async () => {
    if (orchestrator && isRunning) {
      try {
        await orchestrator.runCycle();
      } catch (error) {
        console.error('Cycle error:', error);
      }
    }
  }, 5000);

  return NextResponse.json({ success: true });
}
