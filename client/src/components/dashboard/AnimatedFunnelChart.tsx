import { motion } from "framer-motion";
import { TrendingDown, Users, Filter, Target, Handshake, Trophy } from "lucide-react";

const funnelStages = [
  { 
    stage: "Visitors", 
    value: 12450, 
    percentage: 100, 
    color: "bg-info",
    gradient: "from-info to-info/70",
    icon: Users,
    dropoff: null 
  },
  { 
    stage: "Leads", 
    value: 3240, 
    percentage: 26, 
    color: "bg-chart-4",
    gradient: "from-chart-4 to-chart-4/70",
    icon: Filter,
    dropoff: 74 
  },
  { 
    stage: "Qualified", 
    value: 1680, 
    percentage: 52, 
    color: "bg-warning",
    gradient: "from-warning to-warning/70",
    icon: Target,
    dropoff: 48 
  },
  { 
    stage: "Opportunity", 
    value: 840, 
    percentage: 50, 
    color: "bg-primary",
    gradient: "from-primary to-primary/70",
    icon: Handshake,
    dropoff: 50 
  },
  { 
    stage: "Customers", 
    value: 286, 
    percentage: 34, 
    color: "bg-success",
    gradient: "from-success to-success/70",
    icon: Trophy,
    dropoff: 66 
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.8, y: 20 },
  show: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { type: "spring" as const, stiffness: 100, damping: 15 }
  }
};

export function AnimatedFunnelChart() {
  const maxValue = funnelStages[0].value;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-xl p-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <TrendingDown className="h-5 w-5 text-primary" />
        </motion.div>
        <h3 className="text-lg font-semibold text-foreground">Conversion Funnel</h3>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex flex-col items-center space-y-1"
      >
        {funnelStages.map((stage, index) => {
          const Icon = stage.icon;
          const widthPercent = 100 - index * 15;
          const isLast = index === funnelStages.length - 1;

          return (
            <motion.div
              key={stage.stage}
              variants={itemVariants}
              className="w-full flex flex-col items-center"
            >
              {/* Funnel segment */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="relative w-full flex items-center justify-center"
                style={{ maxWidth: `${widthPercent}%` }}
              >
                {/* Trapezoid shape using clip-path */}
                <motion.div
                  className={`relative w-full h-16 bg-gradient-to-r ${stage.gradient} rounded-lg overflow-hidden cursor-pointer group`}
                  style={{
                    clipPath: isLast 
                      ? 'polygon(5% 0, 95% 0, 100% 100%, 0% 100%)'
                      : 'polygon(0% 0, 100% 0, 95% 100%, 5% 100%)',
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: index * 0.15, duration: 0.5 }}
                >
                  {/* Shimmer effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity, 
                      delay: index * 0.3,
                      repeatDelay: 3 
                    }}
                  />

                  {/* Pulse effect */}
                  <motion.div
                    className="absolute inset-0 bg-white/10"
                    animate={{ opacity: [0, 0.3, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                  />

                  {/* Content */}
                  <div className="absolute inset-0 flex items-center justify-between px-6">
                    <div className="flex items-center gap-3">
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity, delay: index * 0.2 }}
                      >
                        <Icon className="h-5 w-5 text-white" />
                      </motion.div>
                      <span className="text-sm font-semibold text-white">{stage.stage}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <motion.span 
                        className="text-lg font-bold text-white"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 + index * 0.15 }}
                      >
                        {stage.value.toLocaleString()}
                      </motion.span>
                      <span className="text-xs text-white/80 bg-white/20 px-2 py-0.5 rounded-full">
                        {stage.percentage}%
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Drop-off indicator */}
                {stage.dropoff && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.15 }}
                    className="absolute -right-20 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-destructive"
                  >
                    <TrendingDown className="h-3 w-3" />
                    <span className="font-medium">-{stage.dropoff}%</span>
                  </motion.div>
                )}
              </motion.div>

              {/* Connector with flowing particles */}
              {!isLast && (
                <div className="relative h-4 w-full flex justify-center">
                  <div className="relative w-1 h-full">
                    {/* Flow particles */}
                    <motion.div
                      className={`absolute w-2 h-2 rounded-full ${funnelStages[index + 1].color} -left-0.5`}
                      animate={{ 
                        y: [0, 16],
                        opacity: [0, 1, 0],
                        scale: [0.5, 1, 0.5]
                      }}
                      transition={{ 
                        duration: 1, 
                        repeat: Infinity, 
                        delay: index * 0.2 
                      }}
                    />
                    <motion.div
                      className={`absolute w-2 h-2 rounded-full ${funnelStages[index + 1].color} -left-0.5`}
                      animate={{ 
                        y: [0, 16],
                        opacity: [0, 1, 0],
                        scale: [0.5, 1, 0.5]
                      }}
                      transition={{ 
                        duration: 1, 
                        repeat: Infinity, 
                        delay: index * 0.2 + 0.5 
                      }}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </motion.div>

      {/* Bottom stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="mt-6 pt-4 border-t border-border grid grid-cols-3 gap-4 text-center"
      >
        <div>
          <div className="text-2xl font-bold text-success">2.3%</div>
          <div className="text-xs text-muted-foreground">Overall Conversion</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-primary">$847K</div>
          <div className="text-xs text-muted-foreground">Pipeline Value</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-warning">21 days</div>
          <div className="text-xs text-muted-foreground">Avg. Time to Convert</div>
        </div>
      </motion.div>
    </motion.div>
  );
}
