import { motion } from "framer-motion";
import { Target, Sparkles } from "lucide-react";

const stages = [
  { name: "New Leads", target: 200, current: 145, color: "bg-info" },
  { name: "Qualified", target: 100, current: 67, color: "bg-warning" },
  { name: "Proposals Sent", target: 50, current: 42, color: "bg-primary" },
  { name: "Deals Won", target: 25, current: 19, color: "bg-success" },
];

export function StageProgressBars() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="glass-card rounded-xl p-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <Target className="h-5 w-5 text-chart-4" />
        <h3 className="text-lg font-semibold text-foreground">Monthly Targets</h3>
      </div>

      <div className="space-y-5">
        {stages.map((stage, index) => {
          const percentage = Math.round((stage.current / stage.target) * 100);
          const isComplete = percentage >= 100;

          return (
            <motion.div
              key={stage.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{stage.name}</span>
                  {isComplete && (
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                    >
                      <Sparkles className="h-4 w-4 text-warning" />
                    </motion.div>
                  )}
                </div>
                <span className="text-sm text-muted-foreground">
                  {stage.current}/{stage.target}
                </span>
              </div>
              <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className={`absolute left-0 top-0 h-full ${stage.color} rounded-full`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(percentage, 100)}%` }}
                  transition={{ duration: 1, delay: 0.8 + index * 0.1, ease: "easeOut" }}
                />
                {/* Shimmer effect */}
                <motion.div
                  className="absolute top-0 h-full w-20 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ left: ["-20%", "120%"] }}
                  transition={{ duration: 2, repeat: Infinity, delay: index * 0.3 }}
                />
              </div>
              <div className="flex justify-end mt-1">
                <span className={`text-xs font-semibold ${percentage >= 80 ? "text-success" : percentage >= 50 ? "text-warning" : "text-muted-foreground"}`}>
                  {percentage}%
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
