import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDate } from "./analytics.js";
import { CHART } from "./colors.js";

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #dfe4db",
  background: "#ffffff",
  boxShadow: "0 14px 30px -20px rgba(20, 35, 25, 0.35)",
  fontSize: "12px",
  fontFamily: "Poppins, sans-serif",
};

export function WeeklyFlowChart({ rows }) {
  const data = rows.map((row) => ({
    ...row,
    label: formatDate(row.weekStart, { year: false }),
    // A delivery-only week has no outlet target set; don't draw it as zero.
    targetCases: row.targetCases > 0 ? row.targetCases : null,
  }));

  return (
    <div className="ops-chart">
      <ResponsiveContainer width="100%" height={270}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 5" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: CHART.axis, fontSize: 11, fontFamily: "Poppins, sans-serif" }}
            interval="preserveStartEnd"
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: CHART.axis, fontSize: 11, fontFamily: "Poppins, sans-serif" }}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ fill: "rgba(23, 136, 67, 0.05)" }}
            formatter={(value, name) => [`${value} cases`, name]}
          />
          <Bar
            dataKey="deliveredCases"
            name="Delivered"
            fill={CHART.greenSoft}
            radius={[5, 5, 0, 0]}
            maxBarSize={26}
          />
          <Bar
            dataKey="netSoldCases"
            name="Sold (net)"
            fill={CHART.green}
            radius={[5, 5, 0, 0]}
            maxBarSize={26}
          />
          <Line
            type="monotone"
            dataKey="targetCases"
            name="Target"
            stroke={CHART.brown}
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 2.5, fill: CHART.brown, strokeWidth: 0 }}
            activeDot={{ r: 4 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="ops-chart__legend" aria-hidden="true">
        <span>
          <i style={{ backgroundColor: CHART.greenSoft }} /> Delivered
        </span>
        <span>
          <i style={{ backgroundColor: CHART.green }} /> Sold (net)
        </span>
        <span>
          <i className="ops-chart__legend-line" /> Target
        </span>
      </div>
    </div>
  );
}

export function FlavourMixChart({ rows }) {
  const data = rows.filter((row) => row.value > 0);
  const total = data.reduce((sum, row) => sum + row.value, 0);

  if (!data.length || total <= 0) return null;

  return (
    <div className="ops-mix">
      <div className="ops-mix__plot">
        <ResponsiveContainer width="100%" height={224}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={90}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value, name) => [`${value} cases`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="ops-mix__centre">
          <strong>{total}</strong>
          <span>net cases</span>
        </div>
      </div>
      <ul className="ops-mix__legend">
        {data.map((row) => (
          <li key={row.name}>
            <span className="ops-mix__dot" style={{ backgroundColor: row.color }} />
            <span className="ops-mix__name">{row.name}</span>
            <span className="ops-mix__value">{row.value}</span>
            <span className="ops-mix__share">{Math.round((row.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
