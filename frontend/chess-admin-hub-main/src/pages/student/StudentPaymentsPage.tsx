import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard, IndianRupee, AlertCircle, CheckCircle2 } from "lucide-react";

const summary = { totalPaid: 18000, pending: 3000, nextDue: "Apr 1, 2026" };

const payments = [
  { id: "PAY-001", date: "Mar 1, 2026", description: "March Fee – Morning Advanced", amount: 3000, method: "Online", status: "Paid" },
  { id: "PAY-002", date: "Feb 1, 2026", description: "February Fee – Morning Advanced", amount: 3000, method: "Cash", status: "Paid" },
  { id: "PAY-003", date: "Jan 1, 2026", description: "January Fee – Morning Advanced", amount: 3000, method: "Online", status: "Paid" },
  { id: "PAY-004", date: "Dec 1, 2025", description: "December Fee – Morning Advanced", amount: 3000, method: "Cash", status: "Paid" },
  { id: "PAY-005", date: "Nov 1, 2025", description: "November Fee – Morning Advanced", amount: 3000, method: "Online", status: "Paid" },
  { id: "PAY-006", date: "Oct 1, 2025", description: "October Fee – Morning Advanced", amount: 3000, method: "Cash", status: "Paid" },
];

const pendingPayments = [
  { description: "April Fee – Morning Advanced", amount: 3000, dueDate: "Apr 1, 2026" },
];

export default function StudentPaymentsPage() {
  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">My Payments</h1>
          <p className="text-sm text-muted-foreground mt-1">View fee status and payment history</p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="card-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                <IndianRupee className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">₹{summary.totalPaid.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Paid</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">₹{summary.pending.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Pending Amount</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">{summary.nextDue}</p>
                <p className="text-xs text-muted-foreground">Next Due Date</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {pendingPayments.length > 0 && (
          <Card className="card-shadow border-warning/30 bg-warning/5">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-warning" /> Pending Payment
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {pendingPayments[0].description} · Due {pendingPayments[0].dueDate}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-lg font-bold">₹{pendingPayments[0].amount.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">+ 2.36% online fee</p>
                  </div>
                  <Button size="sm">Pay Now</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Payment History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-xs text-muted-foreground font-mono">{p.id}</TableCell>
                    <TableCell className="text-sm">{p.date}</TableCell>
                    <TableCell className="text-sm font-medium">{p.description}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">{p.method}</Badge>
                    </TableCell>
                    <TableCell className="text-sm font-medium">₹{p.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-success/10 text-success border-0">
                        <CheckCircle2 className="h-3 w-3 mr-1" />{p.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
