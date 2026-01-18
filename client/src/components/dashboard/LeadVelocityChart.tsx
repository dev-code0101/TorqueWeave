import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const dailyData = [
  { day: "Mon", new: 24, qualified: 12, won: 3 },
  { day: "Tue", new: 31, qualified: 18, won: 5 },
  { day: "Wed", new: 28, qualified: 15, won: 4 },
  { day: "Thu", new: 42, qualified: 22, won: 7 },
  { day: "Fri", new: 38, qualified: 20, won: 6 },
  { day: "Sat", new: 15, qualified: 8, won: 2 },
  { day: "Sun", new: 12, qualified: 5, won: 1 },
];

const velocityData = [
  { stage: "New → Contacted", days: 1.2 },
  { stage: "Contacted → Qualified", days: 3.5 },
  { stage: "Qualified → Proposal", days: 5.8 },
  { stage: "Proposal → Negotiation", days: 7.2 },
  { stage: "Negotiation → Won", days: 4.1 },
];

export function LeadVelocityChart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass-card rounded-xl p-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold text-foreground">Lead Velocity</h3>
      </div>

      <div className="grid lg:grid-cols-1 gap-6">
        {/* Daily Flow */}
        <div>
          <p className="text-sm text-muted-foreground mb-4">Daily Lead Flow</p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData}>
                <defs>
                  <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(199, 89%, 48%)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(199, 89%, 48%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorQualified" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorWon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 20%)" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(222, 47%, 9%)",
                    border: "1px solid hsl(217, 33%, 20%)",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "hsl(210, 40%, 98%)" }}
                />
                <Area
                  type="monotone"
                  dataKey="new"
                  stroke="hsl(199, 89%, 48%)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorNew)"
                  name="New"
                />
                <Area
                  type="monotone"
                  dataKey="qualified"
                  stroke="hsl(38, 92%, 50%)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorQualified)"
                  name="Qualified"
                />
                <Area
                  type="monotone"
                  dataKey="won"
                  stroke="hsl(142, 71%, 45%)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorWon)"
                  name="Won"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stage Velocity */}
        <div>
          <p className="text-sm text-muted-foreground mb-4">Avg. Days per Stage</p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={velocityData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 20%)" horizontal={false} />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="stage"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 10 }}
                  width={120}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(222, 47%, 9%)",
                    border: "1px solid hsl(217, 33%, 20%)",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [`${value} days`, "Duration"]}
                />
                <Bar
                  dataKey="days"
                  fill="hsl(217, 91%, 60%)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
