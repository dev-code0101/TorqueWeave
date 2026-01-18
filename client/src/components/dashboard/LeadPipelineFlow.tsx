import { motion } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";

const stages = [
  { name: "New", count: 145, color: "bg-info", glowClass: "shadow-[0_0_20px_hsl(199,89%,48%,0.4)]" },
  { name: "Contacted", count: 98, color: "bg-chart-4", glowClass: "shadow-[0_0_20px_hsl(280,65%,60%,0.4)]" },
  { name: "Qualified", count: 67, color: "bg-warning", glowClass: "shadow-[0_0_20px_hsl(38,92%,50%,0.4)]" },
  { name: "Proposal", count: 42, color: "bg-primary", glowClass: "shadow-[0_0_20px_hsl(217,91%,60%,0.4)]" },
  { name: "Negotiation", count: 28, color: "bg-chart-5", glowClass: "shadow-[0_0_20px_hsl(340,75%,55%,0.4)]" },
  { name: "Won", count: 19, color: "bg-success", glowClass: "shadow-[0_0_20px_hsl(142,71%,45%,0.4)]" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0 }
};

export function LeadPipelineFlow() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-xl p-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Zap className="h-5 w-5 text-warning" />
        </motion.div>
        <h3 className="text-lg font-semibold text-foreground">Lead Pipeline Flow</h3>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex items-center justify-between gap-2 overflow-x-auto pb-2"
      >
        {stages.map((stage, index) => (
          <motion.div key={stage.name} variants={itemVariants} className="flex items-center">
            <motion.div
              whileHover={{ scale: 1.05, y: -5 }}
              className={`relative flex flex-col items-center p-4 rounded-xl ${stage.color} ${stage.glowClass} min-w-[100px]`}
            >
              {/* Animated pulse ring */}
              <motion.div
                className={`absolute inset-0 rounded-xl ${stage.color} opacity-50`}
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.2, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
              />
              
              <span className="text-2xl font-bold text-primary-foreground relative z-10">
                {stage.count}
              </span>
              <span className="text-xs text-primary-foreground/80 font-medium relative z-10">
                {stage.name}
              </span>
            </motion.div>

            {index < stages.length - 1 && (
              <motion.div
                className="mx-2 relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
                {/* Flowing particle */}
                <motion.div
                  className={`absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${stages[index + 1].color}`}
                  animate={{ x: [-10, 20], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.3 }}
                />
              </motion.div>
            )}
          </motion.div>
        ))}
      </motion.div>

      {/* Conversion rates */}
      <div className="mt-6 grid grid-cols-5 gap-4">
        {stages.slice(0, -1).map((stage, index) => {
          const conversionRate = Math.round((stages[index + 1].count / stage.count) * 100);
          return (
            <motion.div
              key={`conv-${stage.name}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 + index * 0.1 }}
              className="text-center"
            >
              <div className="text-xs text-muted-foreground mb-1">→ {stages[index + 1].name}</div>
              <div className="text-sm font-semibold text-success">{conversionRate}%</div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
