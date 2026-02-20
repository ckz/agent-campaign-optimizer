'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Metrics {
  timestamp: number;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
  revenue: number;
}

interface CycleData {
  cycleNumber: number;
  timestamp: number;
  winnerName: string;
  winnerReasoning: string;
  metricsAfter: Metrics;
}

interface LeaderboardEntry {
  agentName: string;
  wins: number;
  avgImprovement: number;
}

export default function Dashboard() {
  const [cycles, setCycles] = useState<CycleData[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentCycle, setCurrentCycle] = useState(0);

  const startOptimization = async () => {
    setIsRunning(true);
    
    try {
      const response = await fetch('/api/start', { method: 'POST' });
      const data = await response.json();
      
      if (data.success) {
        fetchLatestData();
      }
    } catch (error) {
      console.error('Failed to start optimization:', error);
      setIsRunning(false);
    }
  };

  const stopOptimization = async () => {
    setIsRunning(false);
    await fetch('/api/stop', { method: 'POST' });
  };

  const fetchLatestData = async () => {
    try {
      const response = await fetch('/api/status');
      const data = await response.json();
      
      setCycles(data.cycles || []);
      setLeaderboard(data.leaderboard || []);
      setCurrentCycle(data.currentCycle || 0);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  useEffect(() => {
    fetchLatestData();
    
    // Poll for updates every 2 seconds when running
    const interval = setInterval(() => {
      if (isRunning) {
        fetchLatestData();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const latestMetrics = cycles.length > 0 ? cycles[cycles.length - 1].metricsAfter : null;

  const chartData = cycles.map(c => ({
    cycle: c.cycleNumber,
    ROAS: c.metricsAfter.roas,
    CTR: c.metricsAfter.ctr,
    CPA: c.metricsAfter.cpa,
    conversions: c.metricsAfter.conversions
  }));

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🤖 Agent Campaign Optimizer
          </h1>
          <p className="text-gray-600">
            Autonomous AI agents competing to optimize advertising campaigns in real-time
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-1">Optimization Control</h2>
              <p className="text-sm text-gray-600">
                {isRunning ? `Running cycle ${currentCycle}...` : 'Ready to start'}
              </p>
            </div>
            <div className="space-x-4">
              {!isRunning ? (
                <button
                  onClick={startOptimization}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Start Optimization
                </button>
              ) : (
                <button
                  onClick={stopOptimization}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                >
                  Stop
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Current Metrics */}
        {latestMetrics && (
          <div className="grid grid-cols-4 gap-4 mb-6">
            <MetricCard title="ROAS" value={`${latestMetrics.roas.toFixed(2)}x`} />
            <MetricCard title="CTR" value={`${latestMetrics.ctr.toFixed(2)}%`} />
            <MetricCard title="CPA" value={`$${latestMetrics.cpa.toFixed(2)}`} />
            <MetricCard title="Conversions" value={latestMetrics.conversions.toString()} />
          </div>
        )}

        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Performance Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Campaign Performance</h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="cycle" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="ROAS" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="CTR" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No data yet. Start optimization to begin.
              </div>
            )}
          </div>

          {/* Agent Leaderboard */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Agent Leaderboard</h2>
            {leaderboard.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={leaderboard}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="agentName" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="wins" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                Leaderboard will appear after first cycle
              </div>
            )}
          </div>
        </div>

        {/* Recent Decisions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Decisions</h2>
          {cycles.length > 0 ? (
            <div className="space-y-3">
              {cycles.slice(-5).reverse().map((cycle) => (
                <div key={cycle.cycleNumber} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">
                        Cycle {cycle.cycleNumber}: {cycle.winnerName}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{cycle.winnerReasoning}</p>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(cycle.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">
              No decisions yet. Start optimization to see agent proposals.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
