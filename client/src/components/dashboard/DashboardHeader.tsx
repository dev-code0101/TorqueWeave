import { motion } from "framer-motion";
import { Zap, TrendingUp } from "lucide-react";

export function DashboardHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-4">
        <motion.div
          animate={{ 
            rotate: [0, 5, -5, 0],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 3, repeat: Infinity }}
          className="p-3 rounded-xl gradient-primary glow-primary"
        >
          <TrendingUp className="h-6 w-6 text-primary-foreground" />
        </motion.div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gradient">
            Lead Flow Dashboard
          </h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            <motion.span
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Zap className="h-4 w-4 text-warning" />
            </motion.span>
            Real-time pipeline analytics
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className="flex items-center gap-3"
      >
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 border border-border">
          <div className="flex items-center gap-1">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-success"
            />
            <span className="text-sm text-muted-foreground">Live</span>
          </div>
          <span className="text-sm font-medium text-foreground">399 leads active</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
