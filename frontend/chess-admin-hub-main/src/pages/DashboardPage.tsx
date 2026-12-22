import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  GraduationCap,
  Layers,
  DollarSign,
  AlertCircle,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getStoredUser } from "@/lib/auth";
import CoachDashboard from "./CoachDashboard";

const stats = [
  {
    title: "Total Students",
    value: "248",
    change: "+12%",
    trend: "up",
    icon: GraduationCap,
    color: "bg-primary/10 text-primary",
  },
  {
    title: "Active Batches",
    value: "12",
    change: "+2",
    trend: "up",
    icon: Layers,
    color: "bg-success/10 text-success",
  },
  {
    title: "Monthly Revenue",
    value: "₹4,85,000",
    change: "+8.2%",
    trend: "up",
    icon: DollarSign,
    color: "bg-warning/10 text-warning",
  },
  {
    title: "Pending Payments",
    value: "23",
    change: "-5",
    trend: "down",
    icon: AlertCircle,
    color: "bg-destructive/10 text-destructive",
  },
];

const studentGrowth = [
  { month: "Sep", students: 180 },
  { month: "Oct", students: 195 },
  { month: "Nov", students: 210 },
  { month: "Dec", students: 205 },
  { month: "Jan", students: 225 },
  { month: "Feb", students: 240 },
  { month: "Mar", students: 248 },
];

const revenueData = [
  { month: "Sep", revenue: 380000 },
  { month: "Oct", revenue: 395000 },
  { month: "Nov", revenue: 420000 },
  { month: "Dec", revenue: 410000 },
  { month: "Jan", revenue: 450000 },
  { month: "Feb", revenue: 465000 },
  { month: "Mar", revenue: 485000 },
];

const recentActivities = [
  {
    text: "New student Arjun Mehta enrolled in Morning Batch",
    time: "2 hours ago",
  },
  {
    text: "Coach Priya marked attendance for Evening Batch",
    time: "3 hours ago",
  },
  { text: "Payment of ₹5,000 received from Ravi Kumar", time: "5 hours ago" },
  { text: "New enquiry from Sneha Patel", time: "6 hours ago" },
  { text: "Batch 'Advanced Adults' reached full capacity", time: "1 day ago" },
];

export default function DashboardPage() {
  const user = getStoredUser();

  if (user?.role === "COACH") {
    return <CoachDashboard />;
  }
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back! Here's what's happening today.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card
              key={stat.title}
              className="card-shadow hover:card-shadow-hover transition-shadow"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-semibold mt-1">{stat.value}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {stat.trend === "up" ? (
                        <TrendingUp className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5 text-success" />
                      )}
                      <span className="text-xs text-success font-medium">
                        {stat.change}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                  >
                    <stat.icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="card-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                Student Growth
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={studentGrowth}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="students"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                Monthly Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={revenueData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                    tickFormatter={(v) => `₹${v / 1000}k`}
                  />
                  <Tooltip
                    formatter={(v: number) => [
                      `₹${v.toLocaleString()}`,
                      "Revenue",
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="hsl(var(--primary))"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="card-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm">{activity.text}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
