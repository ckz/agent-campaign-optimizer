import { NextResponse } from 'next/server';

// Access the global state from start route
declare global {
  var isRunning: boolean;
  var cycleInterval: NodeJS.Timeout | null;
}

export async function POST() {
  global.isRunning = false;
  
  if (global.cycleInterval) {
    clearInterval(global.cycleInterval);
    global.cycleInterval = null;
  }

  return NextResponse.json({ success: true });
}
