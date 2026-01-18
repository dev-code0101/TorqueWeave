import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, UserPlus, PhoneCall, FileText, Trophy, ArrowUpRight } from "lucide-react";

interface ActivityItem {
  id: number;
  type: "new_lead" | "contacted" | "qualified" | "proposal" | "won";
  lead: string;
  company: string;
  time: string;
  value?: string;
}

const activities: ActivityItem[] = [
  { id: 1, type: "new_lead", lead: "Emma Watson", company: "Netflix Inc", time: "Just now" },
  { id: 2, type: "contacted", lead: "John Smith", company: "Apple Corp", time: "2 min ago" },
  { id: 3, type: "qualified", lead: "Sarah Chen", company: "Google LLC", time: "5 min ago" },
  { id: 4, type: "proposal", lead: "Mike Johnson", company: "Meta", time: "12 min ago", value: "$45,000" },
  { id: 5, type: "won", lead: "Lisa Park", company: "Amazon", time: "28 min ago", value: "$120,000" },
  { id: 6, type: "new_lead", lead: "David Kim", company: "Spotify", time: "35 min ago" },
  { id: 7, type: "contacted", lead: "Anna Lee", company: "Uber", time: "1 hour ago" },
  { id: 8, type: "won", lead: "Robert Chen", company: "Stripe", time: "2 hours ago", value: "$85,000" },
];

const typeConfig = {
  new_lead: { icon: UserPlus, color: "text-info", bg: "bg-info/20", label: "New Lead" },
  contacted: { icon: PhoneCall, color: "text-chart-4", bg: "bg-chart-4/20", label: "Contacted" },
  qualified: { icon: ArrowUpRight, color: "text-warning", bg: "bg-warning/20", label: "Qualified" },
  proposal: { icon: FileText, color: "text-primary", bg: "bg-primary/20", label: "Proposal Sent" },
  won: { icon: Trophy, color: "text-success", bg: "bg-success/20", label: "Deal Won" },
};

export function LiveActivityFeed() {
  const [visibleActivities, setVisibleActivities] = useState<ActivityItem[]>([]);
  const [newActivity, setNewActivity] = useState<ActivityItem | null>(null);

  useEffect(() => {
    // Initial load
    setVisibleActivities(activities.slice(0, 5));

    // Simulate new activities coming in
    const interval = setInterval(() => {
      const randomActivity = activities[Math.floor(Math.random() * activities.length)];
      const newItem = {
        ...randomActivity,
        id: Date.now(),
        time: "Just now",
      };
      
      setNewActivity(newItem);
      setVisibleActivities((prev) => [newItem, ...prev.slice(0, 4)]);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-card rounded-xl p-6 h-full"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Activity className="h-5 w-5 text-success" />
          </motion.div>
          <h3 className="text-lg font-semibold text-foreground">Live Activity</h3>
        </div>
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center gap-1"
        >
          <div className="w-2 h-2 rounded-full bg-success" />
          <span className="text-xs text-muted-foreground">Live</span>
        </motion.div>
      </div>

      <div className="space-y-3 overflow-hidden">
        <AnimatePresence mode="popLayout">
          {visibleActivities.map((activity, index) => {
            const config = typeConfig[activity.type];
            const Icon = config.icon;
            const isNew = activity.id === newActivity?.id;

            return (
              <motion.div
                key={activity.id}
                layout
                initial={{ opacity: 0, x: -50, scale: 0.8 }}
                animate={{ 
                  opacity: 1, 
                  x: 0, 
                  scale: 1,
                  transition: { delay: index * 0.05 }
                }}
                exit={{ opacity: 0, x: 50, scale: 0.8 }}
                whileHover={{ scale: 1.02, x: 5 }}
                className={`flex items-center gap-3 p-3 rounded-lg bg-muted/50 cursor-pointer transition-colors hover:bg-muted ${
                  isNew ? "ring-2 ring-success/50" : ""
                }`}
              >
                <motion.div
                  className={`p-2 rounded-lg ${config.bg}`}
                  whileHover={{ rotate: 10 }}
                >
                  <Icon className={`h-4 w-4 ${config.color}`} />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground truncate">
                      {activity.lead}
                    </span>
                    {activity.value && (
                      <span className="text-xs font-semibold text-success">
                        {activity.value}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{config.label}</span>
                    <span>•</span>
                    <span>{activity.company}</span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {activity.time}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
