import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertCircle, GraduationCap, Layers, Users } from "lucide-react";

import CoachDashboard from "./CoachDashboard";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/sonner";
import {
  fetchAdminDashboard,
  fetchAllEnquiries,
  getStoredUser,
  type AdminDashboardResponse,
  type EnquiryResponse,
} from "@/lib/auth";

function formatRupees(amountInPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);
}

function formatRevenueAxis(value: number) {
  const rupees = Number(value) / 100;

  if (rupees >= 100_000) {
    return `₹${(rupees / 100_000).toFixed(1)}L`;
  }

  if (rupees >= 1_000) {
    return `₹${Math.round(rupees / 1_000)}k`;
  }

  return `₹${Math.round(rupees)}`;
}

function formatDateTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function DashboardPage() {
  const user = getStoredUser();
  const isAdmin = user?.role === "ADMIN";

  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(
    null,
  );
  const [enquiries, setEnquiries] = useState<EnquiryResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    let active = true;
    setLoading(true);

    Promise.all([fetchAdminDashboard(), fetchAllEnquiries()])
      .then(([dashboardData, enquiryData]) => {
        if (!active) {
          return;
        }

        setDashboard(dashboardData);
        setEnquiries(enquiryData.slice(0, 5));
      })
      .catch((error: unknown) => {
        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load dashboard data.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isAdmin]);

  if (user?.role === "COACH") {
    return <CoachDashboard />;
  }

  const metrics = dashboard?.monthlyMetrics ?? [];
  const valueOrLoading = (value: string | number | undefined) => {
    if (loading) {
      return "Loading…";
    }

    return value ?? "—";
  };

  const cards = [
    {
      title: "Total Students",
      value: valueOrLoading(dashboard?.totalStudents),
      detail: "All registered students",
      icon: GraduationCap,
      color: "bg-primary/10 text-primary",
    },

    {
      title: "Batches",
      value: valueOrLoading(dashboard?.batchCount),
      detail: "All academy batches",
      icon: Layers,
      color: "bg-warning/10 text-warning",
    },
    {
      title: "Coaches",
      value: valueOrLoading(dashboard?.coachCount),
      detail: "Registered coaches",
      icon: Users,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Paid This Month",
      value: loading
        ? "Loading…"
        : dashboard
          ? formatRupees(dashboard.paidThisMonthInPaise)
          : "—",
      detail: "Payments recorded this month",
      icon: GraduationCap,
      color: "bg-success/10 text-success",
    },
    {
      title: "Pending Payments",
      value: valueOrLoading(dashboard?.pendingPaymentCount),
      detail: loading
        ? "Loading amount…"
        : dashboard
          ? `${formatRupees(dashboard.pendingPaymentAmountInPaise)} outstanding`
          : "Amount unavailable",
      icon: AlertCircle,
      color: "bg-destructive/10 text-destructive",
    },
    {
      title: "Open Enquiries",
      value: valueOrLoading(dashboard?.openEnquiryCount),
      detail: "New or contacted",
      icon: AlertCircle,
      color: "bg-warning/10 text-warning",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Academy overview and performance for the last six months.
          </p>
        </header>

        <section
          aria-label="Academy summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {cards.map((card) => (
            <Card
              key={card.title}
              className="card-shadow transition-shadow hover:card-shadow-hover"
            >
              <CardContent className="flex items-center justify-between gap-3 p-5">
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                  <p className="mt-1 break-words text-2xl font-semibold">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {card.detail}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.color}`}
                >
                  <card.icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        <section
          aria-label="Monthly charts"
          className="grid grid-cols-1 gap-4 xl:grid-cols-2"
        >
          <Card className="card-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                New Student Registrations
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Students registered in each month
              </p>
            </CardHeader>
            <CardContent>
              {metrics.length === 0 && !loading ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  No monthly registration data is available yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={metrics}>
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
                      allowDecimals={false}
                      tick={{ fontSize: 12 }}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="newStudents"
                      name="New students"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                Paid Revenue
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Payments recorded as paid in each month
              </p>
            </CardHeader>
            <CardContent>
              {metrics.length === 0 && !loading ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  No monthly revenue data is available yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={metrics}>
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
                      tickFormatter={formatRevenueAxis}
                    />
                    <Tooltip
                      formatter={(value) => [
                        formatRupees(Number(value)),
                        "Paid revenue",
                      ]}
                    />
                    <Bar
                      dataKey="revenueInPaise"
                      name="Paid revenue"
                      fill="hsl(var(--primary))"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="card-shadow xl:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                Attendance Rate
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Present attendance records as a percentage of all marked records
              </p>
            </CardHeader>
            <CardContent>
              {metrics.length === 0 && !loading ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  No monthly attendance data is available yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={metrics}>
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
                      domain={[0, 100]}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `${value}%`}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <Tooltip
                      formatter={(value) => [
                        `${Number(value)}%`,
                        "Attendance rate",
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="attendanceRate"
                      name="Attendance rate"
                      stroke="hsl(var(--success))"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </section>

        <Card className="card-shadow">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-medium">
                Latest Enquiries
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                The five most recently submitted enquiries
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/enquiries">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">
                Loading enquiries…
              </p>
            ) : enquiries.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                There are no enquiries yet.
              </p>
            ) : (
              <div className="space-y-4">
                {enquiries.map((enquiry) => (
                  <div
                    key={enquiry.id}
                    className="flex flex-col gap-2 border-b pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {enquiry.studentName}
                      </p>
                      <p className="break-words text-sm text-muted-foreground">
                        {enquiry.message}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDateTime(enquiry.createdAt)}
                      </p>
                    </div>
                    <Badge variant="secondary" className="w-fit">
                      {enquiry.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
