import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ScoreDistributionProps {
  distribution: {
    very_weak: number;
    weak: number;
    moderate: number;
    strong: number;
    very_strong: number;
  };
}

const dataConfig = [
  { key: 'very_weak', label: 'Very Weak', color: '#ef4444', range: '0-20' },
  { key: 'weak', label: 'Weak', color: '#f97316', range: '21-40' },
  { key: 'moderate', label: 'Moderate', color: '#eab308', range: '41-60' },
  { key: 'strong', label: 'Strong', color: '#10b981', range: '61-80' },
  { key: 'very_strong', label: 'Very Strong', color: '#22d3ee', range: '81-100' },
];

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: { label: string; value: number; color: string; range: string } }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || !payload[0]) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 shadow-xl">
      <p className="text-sm font-medium text-dark-100">{data.label}</p>
      <p className="text-xs text-dark-400">Score range: {data.range}</p>
      <p className="text-lg font-bold font-mono mt-1" style={{ color: data.color }}>{data.value}</p>
    </div>
  );
}

export default function ScoreDistribution({ distribution }: ScoreDistributionProps) {
  const chartData = dataConfig.map((dc) => ({
    label: dc.label,
    value: distribution[dc.key as keyof typeof distribution] || 0,
    color: dc.color,
    range: dc.range,
  }));

  const hasData = chartData.some((d) => d.value > 0);

  if (!hasData) {
    return (
      <div className="card">
        <h3 className="section-title">Score Distribution</h3>
        <div className="text-center py-8 text-dark-500">
          <p>No audit data yet.</p>
          <p className="text-sm mt-1">Run some password audits to see distribution.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="section-title">Score Distribution</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="30%">
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={60}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
