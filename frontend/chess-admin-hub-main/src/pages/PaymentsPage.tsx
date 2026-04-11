import { DashboardLayout } from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle } from "lucide-react";

type PaymentStatus = "Paid" | "Due" | "Overdue" | "Scheduled";

interface StudentPaymentRow {
  student: string;
  amount: string;
  due: string;
  mode: string;
  status: "Paid" | "Due" | "Overdue";
}

interface StudentBatch {
  batchName: string;
  coach: string;
  schedule: string;
  payments: StudentPaymentRow[];
}

interface CoachPaymentRow {
  coach: string;
  batch: string;
  amount: string;
  payoutDate: string;
  mode: string;
  status: "Paid" | "Due" | "Scheduled";
}

const studentPaymentBatches: StudentBatch[] = [
  {
    batchName: "Beginner Batch A",
    coach: "Coach Rohan",
    schedule: "Mon, Wed, Fri - 5:00 PM",
    payments: [
      { student: "Sneha Patel", amount: "Rs. 5,000", due: "2026-03-25", mode: "UPI", status: "Due" },
      { student: "Vikram Rao", amount: "Rs. 5,000", due: "2026-03-20", mode: "-", status: "Overdue" },
      { student: "Arjun Mehta", amount: "Rs. 5,000", due: "2026-03-15", mode: "Online", status: "Paid" },
    ],
  },
  {
    batchName: "Intermediate Batch B",
    coach: "Coach Meera",
    schedule: "Tue, Thu - 6:30 PM",
    payments: [
      { student: "Priya Nair", amount: "Rs. 5,500", due: "2026-03-28", mode: "-", status: "Due" },
      { student: "Ravi Kumar", amount: "Rs. 13,500", due: "2026-03-10", mode: "Cash", status: "Paid" },
      { student: "Ananya Singh", amount: "Rs. 5,500", due: "2026-03-05", mode: "Online", status: "Paid" },
    ],
  },
  {
    batchName: "Advanced Tournament Batch",
    coach: "Coach Aditya",
    schedule: "Sat, Sun - 10:00 AM",
    payments: [
      { student: "Meera Joshi", amount: "Rs. 7,000", due: "2026-03-01", mode: "Cash", status: "Paid" },
      { student: "Kabir Shah", amount: "Rs. 7,000", due: "2026-03-30", mode: "-", status: "Due" },
    ],
  },
];

const coachPayments: CoachPaymentRow[] = [
  { coach: "Coach Rohan", batch: "Beginner Batch A", amount: "Rs. 18,000", payoutDate: "2026-03-31", mode: "Bank Transfer", status: "Due" },
  { coach: "Coach Meera", batch: "Intermediate Batch B", amount: "Rs. 24,000", payoutDate: "2026-03-31", mode: "Bank Transfer", status: "Scheduled" },
  { coach: "Coach Aditya", batch: "Advanced Tournament Batch", amount: "Rs. 28,000", payoutDate: "2026-03-29", mode: "UPI", status: "Paid" },
];

const studentSummaryCards = [
  { title: "Total Collected", value: "Rs. 4,85,000", tone: "text-foreground" },
  { title: "Pending Amount", value: "Rs. 22,500", tone: "text-warning" },
  { title: "Online Fee (2.36%)", value: "Convenience fee applied on online payments", tone: "text-muted-foreground", compact: true },
];

const coachSummaryCards = [
  { title: "Total Coach Payout", value: "Rs. 70,000", tone: "text-foreground" },
  { title: "Pending Payout", value: "Rs. 18,000", tone: "text-warning" },
  { title: "Next Scheduled Release", value: "2026-03-31", tone: "text-muted-foreground", compact: true },
];

const getStatusStyle = (status: PaymentStatus) => {
  if (status === "Paid") return "bg-success/10 text-success border-0";
  if (status === "Overdue") return "bg-destructive/10 text-destructive border-0";
  if (status === "Scheduled") return "bg-primary/10 text-primary border-0";
  return "bg-warning/10 text-warning border-0";
};

function SummaryCards({
  cards,
}: {
  cards: { title: string; value: string; tone: string; compact?: boolean }[];
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.title} className="card-shadow">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">{card.title}</p>
            <p className={`mt-1 ${card.compact ? "text-sm" : "text-2xl font-semibold"} ${card.tone}`}>{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function PaymentsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Payments</h1>
          <p className="mt-1 text-sm text-muted-foreground">Track student fee collections and coach payouts</p>
        </div>

        <Tabs defaultValue="students" className="space-y-6">
          <TabsList className="justify-start">
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="coaches">Coaches</TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="space-y-6">
            <SummaryCards cards={studentSummaryCards} />

            {studentPaymentBatches.map((batch) => (
              <Card key={batch.batchName} className="card-shadow">
                <CardContent className="space-y-4 p-0">
                  <div className="flex flex-col gap-2 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">{batch.batchName}</h2>
                      <p className="text-sm text-muted-foreground">{batch.schedule}</p>
                    </div>
                    <Badge variant="secondary" className="w-fit border-0 bg-muted text-foreground">
                      {batch.coach}
                    </Badge>
                  </div>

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
                      {batch.payments.map((payment) => (
                        <TableRow key={payment.student + payment.due}>
                          <TableCell className="font-medium">{payment.student}</TableCell>
                          <TableCell>{payment.amount}</TableCell>
                          <TableCell className="text-muted-foreground">{payment.due}</TableCell>
                          <TableCell className="text-muted-foreground">{payment.mode}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={getStatusStyle(payment.status)}>
                              {payment.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {payment.status !== "Paid" && (
                              <Button size="sm" variant="outline" className="text-xs">
                                <CheckCircle className="mr-1 h-3.5 w-3.5" /> Mark Paid
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="coaches" className="space-y-6">
            <SummaryCards cards={coachSummaryCards} />

            <Card className="card-shadow">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Coach</TableHead>
                      <TableHead>Batch</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Payout Date</TableHead>
                      <TableHead>Mode</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {coachPayments.map((payment) => (
                      <TableRow key={payment.coach + payment.batch}>
                        <TableCell className="font-medium">{payment.coach}</TableCell>
                        <TableCell>{payment.batch}</TableCell>
                        <TableCell>{payment.amount}</TableCell>
                        <TableCell className="text-muted-foreground">{payment.payoutDate}</TableCell>
                        <TableCell className="text-muted-foreground">{payment.mode}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={getStatusStyle(payment.status)}>
                            {payment.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {payment.status !== "Paid" && (
                            <Button size="sm" variant="outline" className="text-xs">
                              <CheckCircle className="mr-1 h-3.5 w-3.5" /> Mark Released
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
