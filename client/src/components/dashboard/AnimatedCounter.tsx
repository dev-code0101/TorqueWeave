import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  icon: LucideIcon;
  label: string;
  trend?: { value: string; positive: boolean };
  gradientClass: string;
}

export function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  duration = 2,
  icon: Icon,
  label,
  trend,
  gradientClass,
}: AnimatedCounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      
      setCount(Math.floor(progress * value));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value, duration]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{ scale: 1.02, y: -2 }}
      className="glass-card rounded-xl p-6 relative overflow-hidden group"
    >
      {/* Animated background glow */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 ${gradientClass} rounded-full opacity-20 blur-2xl group-hover:opacity-40 transition-opacity duration-500`} />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <motion.div
            whileHover={{ rotate: 10, scale: 1.1 }}
            className={`p-3 rounded-xl ${gradientClass}`}
          >
            <Icon className="h-5 w-5 text-primary-foreground" />
          </motion.div>
          {trend && (
            <span className={`text-sm font-medium ${trend.positive ? "text-success" : "text-destructive"}`}>
              {trend.value}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground mb-1">{label}</p>
        <p className="text-3xl font-bold text-foreground">
          {prefix}{count.toLocaleString()}{suffix}
        </p>
      </div>
    </motion.div>
  );
}
