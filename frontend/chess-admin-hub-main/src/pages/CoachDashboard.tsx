import { useEffect, useState } from "react";
import { Users, Layers, CheckCircle2, Clock3 } from "lucide-react";

import { DashboardLayout } from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  fetchCoachBatches,
  fetchCoachManagedStudentPayments,
  type BatchResponse,
  type ManagedStudentPaymentsOverview,
} from "@/lib/auth";
import { toast } from "@/components/ui/sonner";

function formatRupees(amountInPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);
}

export default function CoachDashboard() {
  const [batches, setBatches] = useState<BatchResponse[]>([]);
  const [feeBatch, setFeeBatch] = useState("all");
  const [paymentOverview, setPaymentOverview] =
    useState<ManagedStudentPaymentsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([fetchCoachBatches(), fetchCoachManagedStudentPayments()])
      .then(([batchData, paymentData]) => {
        if (!active) return;

        setBatches(batchData);
        setPaymentOverview(paymentData);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load coach dashboard.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Count unique students in case a student can belong to more than one batch.
  const studentCount = new Set(
    batches.flatMap((batch) => batch.students.map((student) => student.id)),
  ).size;

  const feeBatches = [...batches].sort((a, b) =>
    a.name.localeCompare(b.name, "en", { numeric: true, sensitivity: "base" }),
  );
  const paymentsByBatch = new Map(
    paymentOverview?.batches.map((batch) => [batch.batchId, batch.payments]),
  );
  const payments = feeBatches
    .filter((batch) => feeBatch === "all" || String(batch.id) === feeBatch)
    .flatMap((batch) =>
      (paymentsByBatch.get(batch.id) ?? []).map((payment) => ({
        ...payment,
        batchName: batch.name,
      })),
    );

  const paidCount = payments.filter(
    (payment) => payment.status === "PAID",
  ).length;
  const pendingCount = payments.filter(
    (payment) => payment.status === "PENDING",
  ).length;
  const reviewCount = payments.filter((payment) => payment.status === "IN_REVIEW").length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold">Coach Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your batches, students, and fee follow-up for this month.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card className="card-shadow">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">Your Students</p>
                <p className="mt-1 text-2xl font-semibold">
                  {loading ? "…" : studentCount}
                </p>
              </div>
              <Users className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">Your Batches</p>
                <p className="mt-1 text-2xl font-semibold">
                  {loading ? "…" : batches.length}
                </p>
              </div>
              <Layers className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
        </div>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">This Month’s Fees</h2>
              <p className="text-sm text-muted-foreground">
                {paymentOverview?.monthKey ?? "Loading month…"} · {paidCount}{" "}
                paid · {pendingCount} pending
                {reviewCount > 0 && ` · ${reviewCount} awaiting confirmation`}
              </p>
            </div>
          </div>

          <Card className="card-shadow">
            <CardHeader className="flex-row flex-wrap items-center gap-3 space-y-0">
              <CardTitle className="text-base">Student fee status</CardTitle>
              {feeBatches.length > 1 && (
                <Select value={feeBatch} onValueChange={setFeeBatch}>
                  <SelectTrigger className="h-9 w-full sm:w-52" aria-label="Filter student fees by batch">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All batches</SelectItem>
                    {feeBatches.map((batch) => (
                      <SelectItem key={batch.id} value={String(batch.id)}>
                        {batch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-muted-foreground">
                  Loading payment details…
                </p>
              ) : payments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {feeBatch === "all"
                    ? "No payment records are available for this month."
                    : "No payment records for this batch this month."}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Batch</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment) => (
                        <TableRow key={payment.paymentId}>
                          <TableCell className="font-medium">
                            {payment.studentName}
                          </TableCell>
                          <TableCell>{payment.batchName}</TableCell>
                          <TableCell>
                            {formatRupees(payment.amountInPaise)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className={
                                payment.status === "PAID"
                                  ? "border-0 bg-success/10 text-success"
                                  : "border-0 bg-warning/10 text-warning"
                              }
                            >
                              {payment.status === "PAID" ? (
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                              ) : (
                                <Clock3 className="mr-1 h-3 w-3" />
                              )}
                              {payment.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Your Batches</h2>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading batches…</p>
          ) : batches.length === 0 ? (
            <Card>
              <CardContent className="p-5 text-sm text-muted-foreground">
                No batches are assigned to you.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {batches.map((batch) => (
                <Card key={batch.id} className="card-shadow">
                  <CardContent className="space-y-2 p-5">
                    <h3 className="font-semibold">{batch.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {batch.timeSlot}
                    </p>
                    <p className="text-sm">
                      {batch.studentCount} / {batch.studentLimit} students
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
