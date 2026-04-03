import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle } from "lucide-react";

const payments = [
  { student: "Sneha Patel", amount: "₹5,000", due: "2026-03-25", status: "Due", mode: "" },
  { student: "Vikram Rao", amount: "₹5,000", due: "2026-03-20", status: "Overdue", mode: "" },
  { student: "Priya Nair", amount: "₹5,000", due: "2026-03-28", status: "Due", mode: "" },
  { student: "Arjun Mehta", amount: "₹5,000", due: "2026-03-15", status: "Paid", mode: "Online" },
  { student: "Ravi Kumar", amount: "₹13,500", due: "2026-03-10", status: "Paid", mode: "Cash" },
  { student: "Ananya Singh", amount: "₹5,000", due: "2026-03-05", status: "Paid", mode: "Online" },
  { student: "Meera Joshi", amount: "₹5,000", due: "2026-03-01", status: "Paid", mode: "Cash" },
];

const getStatusStyle = (status: string) => {
  if (status === "Paid") return "bg-success/10 text-success border-0";
  if (status === "Overdue") return "bg-destructive/10 text-destructive border-0";
  return "bg-warning/10 text-warning border-0";
};

export default function PaymentsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Payments</h1>
          <p className="text-sm text-muted-foreground mt-1">Track and manage student payments</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="card-shadow">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Total Collected</p>
              <p className="text-2xl font-semibold mt-1">₹4,85,000</p>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Pending Amount</p>
              <p className="text-2xl font-semibold mt-1 text-warning">₹15,000</p>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Online Fee (2.36%)</p>
              <p className="text-xs text-muted-foreground mt-1">Convenience fee applied on online payments</p>
            </CardContent>
          </Card>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.student + p.due}>
                    <TableCell className="font-medium">{p.student}</TableCell>
                    <TableCell>{p.amount}</TableCell>
                    <TableCell className="text-muted-foreground">{p.due}</TableCell>
                    <TableCell className="text-muted-foreground">{p.mode || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={getStatusStyle(p.status)}>{p.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {p.status !== "Paid" && (
                        <Button size="sm" variant="outline" className="text-xs">
                          <CheckCircle className="h-3.5 w-3.5 mr-1" /> Mark Paid
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
