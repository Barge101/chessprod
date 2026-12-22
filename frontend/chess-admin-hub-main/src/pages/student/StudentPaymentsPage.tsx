import { useEffect, useState } from "react";
import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, CheckCircle2, CreditCard, IndianRupee } from "lucide-react";
import {
  getStoredUser,
  fetchStudentPayments,
  type PaymentMethod,
  type StudentPaymentItem,
  type StudentPaymentOverview,

} from "@/lib/auth";
import { ImageUpload, PaymentImage } from "@/components/PaymentImage";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/sonner";

function formatRupees(amountInPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);
}

function formatDate(value: string | null) {
  if (!value) {
    return "Not available";
  }

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getMethodLabel(method: PaymentMethod | null) {
  if (method === "RAZORPAY") {
    return "Razorpay";
  }

  if (method === "UPI") return "UPI";
  if (method === "CASH") {
    return "Cash";
  }

  return "Pending";
}

async function downloadReceipt(payment: StudentPaymentItem) {
  const { PDFDocument } = await import("pdf-lib");
  const student = getStoredUser();
  // Use system fonts for the rupee symbol and multilingual names.
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 860;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 1200, 860);
  ctx.fillStyle = "#15243a";
  ctx.fillRect(0, 0, 1200, 140);
  ctx.fillStyle = "white";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText("Gambit Chess Academy", 64, 88);
  ctx.fillStyle = "#147557";
  ctx.fillText("Payment receipt", 64, 230);
  const details = [
    ["Receipt", payment.paymentCode],
    ["Student", [student?.firstName, student?.lastName].join(" ")],
    ["Fee", payment.description],
    ["Confirmed", formatDate(payment.paidAt)],
    ["Method", getMethodLabel(payment.method)],
    ["Amount paid", formatRupees(payment.amountInPaise)],
  ];
  details.forEach(([label, value], index) => {
    ctx.fillStyle = "#52657a";
    ctx.font = "32px sans-serif";
    ctx.fillText(label, 64, 330 + index * 86);
    ctx.fillStyle = "#15243a";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(value, 410, 330 + index * 86, 720);
  });
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([600, 430]);
  page.drawImage(await pdf.embedPng(canvas.toDataURL()), { width: 600, height: 430 });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" }));
  link.download = payment.paymentCode + ".pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

export default function StudentPaymentsPage() {
  const [data, setData] = useState<StudentPaymentOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<{ payment: StudentPaymentItem; upload: boolean } | null>(null);

  async function loadPayments() {
    const response = await fetchStudentPayments();
    setData(response);
  }

  useEffect(() => {
    loadPayments()
      .catch((error) => {
        const message = error instanceof Error ? error.message : "Unable to load payments right now.";
        toast.error(message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!data?.pendingPayments.some((payment) => payment.status === "IN_REVIEW")) return;
    const refresh = () => {
      if (!document.hidden) void loadPayments().catch(() => undefined);
    };
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [data]);

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">My Payments</h1>
          <p className="mt-1 text-sm text-muted-foreground">View fee status and payment history</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="card-shadow">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10">
                <IndianRupee className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {loading || !data ? "--" : formatRupees(data.summary.totalPaidInPaise)}
                </p>
                <p className="text-xs text-muted-foreground">Total Paid</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/10">
                <AlertCircle className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {loading || !data ? "--" : formatRupees(data.summary.pendingInPaise)}
                </p>
                <p className="text-xs text-muted-foreground">Pending Amount</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {loading || !data ? "Loading..." : formatDate(data.summary.nextDueDate)}
                </p>
                <p className="text-xs text-muted-foreground">Next Due Date</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {data?.pendingPayments.length ? data.pendingPayments.map((payment) => (
          <Card key={payment.id} className="card-shadow border-warning/30 bg-warning/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <AlertCircle className="h-4 w-4 text-warning" />
                  {payment.status === "IN_REVIEW" ? "Waiting for Confirmation" : "Pending Payment"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{payment.description} &middot; Due {formatDate(payment.dueDate)}</p>
                {payment.adminComment && <p className="mt-2 text-sm text-destructive">Screenshot rejected &middot; {payment.adminComment}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <strong className="text-lg">{formatRupees(payment.amountInPaise)}</strong>
                {payment.status === "IN_REVIEW" ? (
                  <span className="text-sm">Screenshot submitted. Please do not pay again.</span>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => setDialog({ payment, upload: true })}>Add SS</Button>
                    <Button size="sm" onClick={() => setDialog({ payment, upload: false })}>Pay Now</Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )) : (
          <p className="rounded-lg border bg-card p-5 text-sm text-muted-foreground">
            {loading ? "Loading payments..." : data ? "No pending payments right now." : "Could not load payments. Please refresh."}
          </p>
        )}

        <Dialog open={!!dialog} onOpenChange={(open) => !open && setDialog(null)}>
          {dialog && <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{dialog.upload ? "Add payment screenshot" : "Scan to pay"} &middot; {formatRupees(dialog.payment.amountInPaise)}</DialogTitle>
              <DialogDescription>{dialog.payment.description}</DialogDescription>
            </DialogHeader>
            {dialog.upload ? (
              <ImageUpload paymentId={dialog.payment.id} onSaved={() => {
                setDialog(null);
                void loadPayments().catch(() => toast.error("Screenshot sent. Refresh to see your status."));
              }} />
            ) : (
              <>
                <PaymentImage />
                <p className="text-sm">Scan with a UPI app, check the recipient and enter <strong>{formatRupees(dialog.payment.amountInPaise)}</strong>. After paying, add one screenshot showing the amount and transaction reference.</p>
                <Button onClick={() => setDialog({ ...dialog, upload: true })}>Add SS</Button>
              </>
            )}
            <Button variant="outline" onClick={() => setDialog(null)}>Close</Button>
          </DialogContent>}
        </Dialog>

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
                  <TableHead>Comment</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center text-sm text-muted-foreground">
                      Loading payment history...
                    </TableCell>
                  </TableRow>
                ) : data && data.paymentHistory.length > 0 ? (
                  data.paymentHistory.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">{payment.paymentCode}</TableCell>
                      <TableCell className="text-sm">{formatDate(payment.paidAt || payment.createdAt)}</TableCell>
                      <TableCell className="text-sm font-medium">{payment.description}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {getMethodLabel(payment.method)}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[240px] text-xs text-muted-foreground">
                        {payment.adminComment?.trim() || "-"}
                      </TableCell>
                      <TableCell className="text-sm font-medium">{formatRupees(payment.amountInPaise)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="border-0 bg-success/10 text-success">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Paid
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => downloadReceipt(payment).catch(() => toast.error("Could not create receipt."))}>
                          Download PDF
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center text-sm text-muted-foreground">
                      No completed payments yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
