import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const funnelData = [
  { stage: "Website Visitors", value: 12450, percentage: 100, color: "bg-chart-1" },
  { stage: "Leads Captured", value: 3240, percentage: 26, color: "bg-chart-2" },
  { stage: "Qualified Leads", value: 1680, percentage: 52, color: "bg-chart-3" },
  { stage: "Opportunities", value: 840, percentage: 50, color: "bg-chart-4" },
  { stage: "Customers", value: 286, percentage: 34, color: "bg-chart-5" },
];

export function LeadsFunnel() {
  return (
    <Card className="shadow-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Lead Funnel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {funnelData.map((item, index) => {
          const widthPercentage = 100 - index * 15;
          return (
            <div key={item.stage} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">{item.stage}</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">
                    {item.value.toLocaleString()}
                  </span>
                  {index > 0 && (
                    <span className="text-xs text-muted-foreground">
                      ({item.percentage}%)
                    </span>
                  )}
                </div>
              </div>
              <div className="relative h-8 bg-muted rounded-lg overflow-hidden">
                <div
                  className={`absolute left-0 top-0 h-full ${item.color} rounded-lg transition-all duration-500 ease-out`}
                  style={{ width: `${widthPercentage}%`, opacity: 0.85 }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
