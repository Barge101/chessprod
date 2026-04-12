import { useEffect, useMemo, useState } from "react";
import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, CheckCircle2, CreditCard, IndianRupee } from "lucide-react";
import {
  createStudentPaymentOrder,
  fetchStudentPayments,
  type PaymentMethod,
  type StudentPaymentItem,
  type StudentPaymentOverview,
  verifyStudentPayment,
} from "@/lib/auth";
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

  if (method === "CASH") {
    return "Cash";
  }

  return "Pending";
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function StudentPaymentsPage() {
  const [data, setData] = useState<StudentPaymentOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<number | null>(null);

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

  const firstPendingPayment = useMemo(
    () => data?.pendingPayments?.[0] ?? null,
    [data],
  );

  async function handlePayNow(payment: StudentPaymentItem) {
    setPayingId(payment.id);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay checkout.");
      }

      const order = await createStudentPaymentOrder(payment.id);

      await new Promise<void>((resolve, reject) => {
        const checkout = new window.Razorpay({
          key: order.keyId,
          amount: order.amountInPaise,
          currency: order.currency,
          name: "ChessProd Academy",
          description: order.description,
          order_id: order.razorpayOrderId,
          prefill: {
            name: order.studentName,
            email: order.studentEmail,
          },
          theme: {
            color: "#111827",
          },
          handler: async (response) => {
            try {
              await verifyStudentPayment(payment.id, {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              await loadPayments();
              toast.success("Payment completed successfully.");
              resolve();
            } catch (error) {
              reject(error);
            }
          },
          modal: {
            ondismiss: () => resolve(),
          },
        });

        checkout.open();
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to process payment right now.";
      toast.error(message);
    } finally {
      setPayingId(null);
    }
  }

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

        {firstPendingPayment ? (
          <Card className="card-shadow border-warning/30 bg-warning/5">
            <CardContent className="p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <AlertCircle className="h-4 w-4 text-warning" /> Pending Payment
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {firstPendingPayment.description} · Due {formatDate(firstPendingPayment.dueDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-lg font-bold">{formatRupees(firstPendingPayment.amountInPaise)}</p>
                    <p className="text-[10px] text-muted-foreground">Secure checkout via Razorpay</p>
                  </div>
                  <Button
                    size="sm"
                    disabled={payingId === firstPendingPayment.id}
                    onClick={() => handlePayNow(firstPendingPayment)}
                  >
                    {payingId === firstPendingPayment.id ? "Opening..." : "Pay Now"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="card-shadow">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">No pending payments right now.</p>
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
                  <TableHead>Comment</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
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
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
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
