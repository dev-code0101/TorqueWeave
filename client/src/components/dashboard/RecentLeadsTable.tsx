import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const leads = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@company.com",
    company: "Tech Solutions Inc",
    status: "hot",
    value: "$24,500",
    date: "2 hours ago",
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "m.chen@startup.io",
    company: "StartupIO",
    status: "warm",
    value: "$18,000",
    date: "5 hours ago",
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    email: "emily.r@enterprise.com",
    company: "Enterprise Corp",
    status: "hot",
    value: "$52,000",
    date: "1 day ago",
  },
  {
    id: 4,
    name: "David Kim",
    email: "d.kim@consulting.co",
    company: "Kim Consulting",
    status: "cold",
    value: "$8,500",
    date: "1 day ago",
  },
  {
    id: 5,
    name: "Lisa Thompson",
    email: "lisa@agency.net",
    company: "Creative Agency",
    status: "warm",
    value: "$15,200",
    date: "2 days ago",
  },
];

const statusStyles = {
  hot: "bg-destructive/10 text-destructive border-destructive/20",
  warm: "bg-warning/10 text-warning border-warning/20",
  cold: "bg-primary/10 text-primary border-primary/20",
};

export function RecentLeadsTable() {
  return (
    <Card className="shadow-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Recent Leads</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="gradient-primary text-primary-foreground text-sm font-medium">
                    {lead.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">{lead.name}</p>
                  <p className="text-sm text-muted-foreground">{lead.company}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <Badge
                  variant="outline"
                  className={statusStyles[lead.status as keyof typeof statusStyles]}
                >
                  {lead.status}
                </Badge>
                <div className="text-right">
                  <p className="font-semibold text-foreground">{lead.value}</p>
                  <p className="text-xs text-muted-foreground">{lead.date}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
