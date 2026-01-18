import { motion, AnimatePresence } from "framer-motion";
import { BarChart3, Play, ChevronRight, Clock } from "lucide-react";
import { useState } from "react";

interface Lead {
  id: number;
  name: string;
  company: string;
  value: number;
  stages: {
    name: string;
    start: number;
    duration: number;
    color: string;
    bgColor: string;
  }[];
}

const leads: Lead[] = [
  {
    id: 1,
    name: "Sarah Chen",
    company: "TechCorp",
    value: 125000,
    stages: [
      { name: "New", start: 0, duration: 2, color: "bg-info", bgColor: "rgba(14, 165, 233, 0.2)" },
      { name: "Contacted", start: 2, duration: 3, color: "bg-chart-4", bgColor: "rgba(168, 85, 247, 0.2)" },
      { name: "Qualified", start: 5, duration: 2, color: "bg-warning", bgColor: "rgba(245, 158, 11, 0.2)" },
      { name: "Proposal", start: 7, duration: 4, color: "bg-primary", bgColor: "rgba(59, 130, 246, 0.2)" },
      { name: "Negotiation", start: 11, duration: 3, color: "bg-chart-5", bgColor: "rgba(236, 72, 153, 0.2)" },
    ],
  },
  {
    id: 2,
    name: "Mike Johnson",
    company: "StartupIO",
    value: 85000,
    stages: [
      { name: "New", start: 1, duration: 1, color: "bg-info", bgColor: "rgba(14, 165, 233, 0.2)" },
      { name: "Contacted", start: 2, duration: 2, color: "bg-chart-4", bgColor: "rgba(168, 85, 247, 0.2)" },
      { name: "Qualified", start: 4, duration: 3, color: "bg-warning", bgColor: "rgba(245, 158, 11, 0.2)" },
      { name: "Proposal", start: 7, duration: 5, color: "bg-primary", bgColor: "rgba(59, 130, 246, 0.2)" },
    ],
  },
  {
    id: 3,
    name: "Emily Davis",
    company: "Enterprise Co",
    value: 250000,
    stages: [
      { name: "New", start: 0, duration: 1, color: "bg-info", bgColor: "rgba(14, 165, 233, 0.2)" },
      { name: "Contacted", start: 1, duration: 2, color: "bg-chart-4", bgColor: "rgba(168, 85, 247, 0.2)" },
      { name: "Qualified", start: 3, duration: 4, color: "bg-warning", bgColor: "rgba(245, 158, 11, 0.2)" },
      { name: "Proposal", start: 7, duration: 3, color: "bg-primary", bgColor: "rgba(59, 130, 246, 0.2)" },
      { name: "Negotiation", start: 10, duration: 2, color: "bg-chart-5", bgColor: "rgba(236, 72, 153, 0.2)" },
      { name: "Won", start: 12, duration: 2, color: "bg-success", bgColor: "rgba(34, 197, 94, 0.2)" },
    ],
  },
  {
    id: 4,
    name: "James Wilson",
    company: "Global Systems",
    value: 175000,
    stages: [
      { name: "New", start: 2, duration: 2, color: "bg-info", bgColor: "rgba(14, 165, 233, 0.2)" },
      { name: "Contacted", start: 4, duration: 4, color: "bg-chart-4", bgColor: "rgba(168, 85, 247, 0.2)" },
      { name: "Qualified", start: 8, duration: 3, color: "bg-warning", bgColor: "rgba(245, 158, 11, 0.2)" },
    ],
  },
  {
    id: 5,
    name: "Lisa Anderson",
    company: "InnovateTech",
    value: 95000,
    stages: [
      { name: "New", start: 3, duration: 1, color: "bg-info", bgColor: "rgba(14, 165, 233, 0.2)" },
      { name: "Contacted", start: 4, duration: 2, color: "bg-chart-4", bgColor: "rgba(168, 85, 247, 0.2)" },
      { name: "Qualified", start: 6, duration: 2, color: "bg-warning", bgColor: "rgba(245, 158, 11, 0.2)" },
      { name: "Proposal", start: 8, duration: 6, color: "bg-primary", bgColor: "rgba(59, 130, 246, 0.2)" },
    ],
  },
  {
    id: 6,
    name: "David Kim",
    company: "FutureTech",
    value: 320000,
    stages: [
      { name: "New", start: 0, duration: 1, color: "bg-info", bgColor: "rgba(14, 165, 233, 0.2)" },
      { name: "Contacted", start: 1, duration: 1, color: "bg-chart-4", bgColor: "rgba(168, 85, 247, 0.2)" },
      { name: "Qualified", start: 2, duration: 2, color: "bg-warning", bgColor: "rgba(245, 158, 11, 0.2)" },
      { name: "Proposal", start: 4, duration: 3, color: "bg-primary", bgColor: "rgba(59, 130, 246, 0.2)" },
      { name: "Negotiation", start: 7, duration: 4, color: "bg-chart-5", bgColor: "rgba(236, 72, 153, 0.2)" },
      { name: "Won", start: 11, duration: 1, color: "bg-success", bgColor: "rgba(34, 197, 94, 0.2)" },
    ],
  },
];

const weeks = Array.from({ length: 14 }, (_, i) => `W${i + 1}`);

const stageColors = [
  { name: "New", color: "bg-info", textColor: "text-info" },
  { name: "Contacted", color: "bg-chart-4", textColor: "text-chart-4" },
  { name: "Qualified", color: "bg-warning", textColor: "text-warning" },
  { name: "Proposal", color: "bg-primary", textColor: "text-primary" },
  { name: "Negotiation", color: "bg-chart-5", textColor: "text-chart-5" },
  { name: "Won", color: "bg-success", textColor: "text-success" },
];

export function LeadsGanttChart() {
  const [hoveredLead, setHoveredLead] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const totalWidth = 14;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card rounded-xl p-6 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: isPlaying ? 360 : 0 }}
            transition={{ duration: 3, repeat: isPlaying ? Infinity : 0, ease: "linear" }}
          >
            <BarChart3 className="h-5 w-5 text-primary" />
          </motion.div>
          <h3 className="text-lg font-semibold text-foreground">Lead Journey Timeline</h3>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsPlaying(!isPlaying)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-medium"
        >
          <Play className={`h-4 w-4 ${isPlaying ? 'fill-primary' : ''}`} />
          {isPlaying ? 'Live' : 'Paused'}
        </motion.button>
      </div>

      {/* Timeline header */}
      <div className="flex mb-2">
        <div className="w-48 shrink-0" />
        <div className="flex-1 flex relative">
          {/* Animated progress line */}
          {isPlaying && (
            <motion.div
              className="absolute top-0 h-full w-0.5 bg-gradient-to-b from-primary via-primary to-transparent z-20"
              initial={{ left: '0%' }}
              animate={{ left: ['0%', '100%'] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <motion.div
                className="absolute -top-1 -left-1.5 w-4 h-4 rounded-full bg-primary"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            </motion.div>
          )}
          
          {weeks.map((week, i) => (
            <motion.div
              key={week}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex-1 text-center text-xs text-muted-foreground font-medium py-2"
            >
              {week}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Grid container */}
      <div className="relative">
        {/* Background grid */}
        <div className="absolute inset-0 flex ml-48">
          {weeks.map((_, i) => (
            <div 
              key={i} 
              className={`flex-1 border-l ${i % 2 === 0 ? 'bg-muted/20' : ''} border-border/20`} 
            />
          ))}
        </div>

        {/* Leads rows */}
        <div className="relative space-y-2">
          {leads.map((lead, leadIndex) => {
            const isHovered = hoveredLead === lead.id;
            const lastStage = lead.stages[lead.stages.length - 1];
            const isWon = lastStage.name === "Won";
            const totalDuration = lastStage.start + lastStage.duration;

            return (
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + leadIndex * 0.08 }}
                onMouseEnter={() => setHoveredLead(lead.id)}
                onMouseLeave={() => setHoveredLead(null)}
                className={`flex items-center rounded-lg transition-colors ${isHovered ? 'bg-muted/30' : ''}`}
              >
                {/* Lead info */}
                <div className="w-48 shrink-0 pr-4 py-3">
                  <div className="flex items-center gap-3">
                    <motion.div
                      animate={isHovered ? { scale: 1.1 } : { scale: 1 }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        isWon ? 'bg-success' : 'bg-primary'
                      }`}
                    >
                      {lead.name.split(' ').map(n => n[0]).join('')}
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">{lead.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{lead.company}</div>
                    </div>
                  </div>
                </div>

                {/* Gantt bars */}
                <div className="flex-1 h-12 relative">
                  {lead.stages.map((stage, stageIndex) => (
                    <motion.div
                      key={`${lead.id}-${stage.name}`}
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      transition={{
                        delay: 0.3 + leadIndex * 0.08 + stageIndex * 0.08,
                        duration: 0.4,
                        ease: "easeOut",
                      }}
                      style={{
                        left: `${(stage.start / totalWidth) * 100}%`,
                        width: `${(stage.duration / totalWidth) * 100}%`,
                      }}
                      className={`absolute top-1/2 -translate-y-1/2 h-8 ${stage.color} rounded-md origin-left cursor-pointer group/bar shadow-sm`}
                    >
                      {/* Animated shimmer */}
                      {isPlaying && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-md"
                          animate={{ x: ['-100%', '200%'] }}
                          transition={{ 
                            duration: 2, 
                            repeat: Infinity, 
                            delay: stageIndex * 0.3,
                            repeatDelay: 2
                          }}
                        />
                      )}

                      {/* Stage name inside bar */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] font-medium text-white/90 truncate px-1">
                          {stage.duration >= 2 ? stage.name : ''}
                        </span>
                      </div>
                      
                      {/* Enhanced tooltip */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 5, scale: 0.95 }}
                            className="absolute -top-16 left-1/2 -translate-x-1/2 bg-card px-3 py-2 rounded-lg text-xs font-medium opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-20 border border-border shadow-lg"
                          >
                            <div className="font-semibold text-foreground">{stage.name}</div>
                            <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                              <Clock className="h-3 w-3" />
                              {stage.duration} week{stage.duration > 1 ? 's' : ''}
                            </div>
                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-card border-r border-b border-border rotate-45" />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Connection line to next stage */}
                      {stageIndex < lead.stages.length - 1 && (
                        <motion.div
                          className="absolute right-0 top-1/2 -translate-y-1/2"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 + stageIndex * 0.1 }}
                        >
                          <ChevronRight className="h-3 w-3 text-white/60" />
                        </motion.div>
                      )}
                    </motion.div>
                  ))}

                  {/* Pulsing current position for active leads */}
                  {!isWon && isPlaying && (
                    <motion.div
                      className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-foreground shadow-lg z-10"
                      style={{
                        left: `${((lastStage.start + lastStage.duration) / totalWidth) * 100}%`,
                        marginLeft: '-6px'
                      }}
                      animate={{ 
                        scale: [1, 1.5, 1],
                        boxShadow: [
                          '0 0 0 0 rgba(255,255,255,0.4)',
                          '0 0 0 8px rgba(255,255,255,0)',
                          '0 0 0 0 rgba(255,255,255,0.4)'
                        ]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}

                  {/* Won indicator */}
                  {isWon && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 1, type: "spring" }}
                      className="absolute top-1/2 -translate-y-1/2 -right-6"
                    >
                      <motion.span
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                        className="text-lg"
                      >
                        🏆
                      </motion.span>
                    </motion.div>
                  )}
                </div>

                {/* Value indicator */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isHovered ? 1 : 0.6 }}
                  className="w-24 text-right pr-2"
                >
                  <span className={`text-sm font-semibold ${isWon ? 'text-success' : 'text-foreground'}`}>
                    ${(lead.value / 1000).toFixed(0)}K
                  </span>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-border"
      >
        {stageColors.map((item, index) => (
          <motion.div 
            key={item.name} 
            className="flex items-center gap-2 cursor-pointer group"
            whileHover={{ scale: 1.05 }}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.9 + index * 0.05 }}
          >
            <motion.div 
              className={`w-3 h-3 rounded ${item.color}`}
              whileHover={{ scale: 1.3 }}
            />
            <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
              {item.name}
            </span>
          </motion.div>
        ))}
      </motion.div>

      {/* Summary stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
        className="mt-4 grid grid-cols-4 gap-4"
      >
        {[
          { label: "Active Leads", value: leads.filter(l => l.stages[l.stages.length - 1].name !== "Won").length, color: "text-primary" },
          { label: "Won Deals", value: leads.filter(l => l.stages[l.stages.length - 1].name === "Won").length, color: "text-success" },
          { label: "Avg. Duration", value: "9 weeks", color: "text-warning" },
          { label: "Total Value", value: "$1.05M", color: "text-chart-4" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2 + i * 0.1 }}
            className="text-center p-3 rounded-lg bg-muted/30"
          >
            <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
