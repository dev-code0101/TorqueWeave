import { Users, TrendingUp, Target, DollarSign, Timer, Percent } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { AnimatedCounter } from "@/components/dashboard/AnimatedCounter";
import { LeadPipelineFlow } from "@/components/dashboard/LeadPipelineFlow";
import { LeadsGanttChart } from "@/components/dashboard/LeadsGanttChart";
import { LiveActivityFeed } from "@/components/dashboard/LiveActivityFeed";
import { LeadVelocityChart } from "@/components/dashboard/LeadVelocityChart";
import { StageProgressBars } from "@/components/dashboard/StageProgressBars";
import { AnimatedFunnelChart } from "@/components/dashboard/AnimatedFunnelChart";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-chart-4/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-success/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
      </div>

      <div className="relative container py-8 space-y-6">
        <DashboardHeader />

        {/* Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <AnimatedCounter
            value={3240}
            label="Total Leads"
            icon={Users}
            gradientClass="gradient-info"
            trend={{ value: "+12.5%", positive: true }}
          />
          <AnimatedCounter
            value={1680}
            label="Qualified Leads"
            icon={Target}
            gradientClass="gradient-warning"
            trend={{ value: "+8.3%", positive: true }}
          />
          <AnimatedCounter
            value={847}
            prefix="$"
            suffix="K"
            label="Pipeline Value"
            icon={DollarSign}
            gradientClass="gradient-success"
            trend={{ value: "+18.7%", positive: true }}
          />
          <AnimatedCounter
            value={88}
            suffix="%"
            label="Conversion Rate"
            icon={TrendingUp}
            gradientClass="gradient-primary"
            trend={{ value: "+2.1%", positive: true }}
          />
          <AnimatedCounter
            value={21}
            suffix=" days"
            label="Avg. Cycle Time"
            icon={Timer}
            gradientClass="gradient-purple"
            trend={{ value: "-3 days", positive: true }}
          />
          <AnimatedCounter
            value={34}
            suffix="%"
            label="Win Rate"
            icon={Percent}
            gradientClass="gradient-pink"
            trend={{ value: "-1.2%", positive: false }}
          />
        </div>

        {/* Pipeline Flow */}
        <LeadPipelineFlow />

        {/* Funnel & Gantt Side by Side */}
        <div className="grid gap-6 lg:grid-cols-2">
          <AnimatedFunnelChart />
          <LeadVelocityChart />
        </div>

        {/* Full Width Gantt Chart */}
        <LeadsGanttChart />

        {/* Bottom Section */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <StageProgressBars />
          </div>
          <LiveActivityFeed />
        </div>
      </div>
    </div>
  );
};

export default Index;
