import { useCallback, useEffect, useState } from "react";
import { ImageUpload, PaymentImage } from "@/components/PaymentImage";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, CheckCircle, ChevronDown } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import {
  fetchAdminManagedStudentPayments,
  fetchReviews,
  reviewPayment,
  fetchCoachManagedStudentPayments,
  getStoredUser,
  markStudentPaymentPaidByAdmin,
  type ManagedStudentPaymentRow,
  type ManagedStudentPaymentsOverview,
} from "@/lib/auth";

type PaymentStatus = "Waiting for Confirmation" | "Paid" | "Due" | "Overdue" | "Scheduled";

interface CoachPaymentRow {
  coach: string;
  batch: string;
  amount: string;
  payoutDate: string;
  mode: string;
  status: "Paid" | "Due" | "Scheduled";
}

const coachPayments: CoachPaymentRow[] = [
  { coach: "Coach Rohan", batch: "Beginner Batch A", amount: "Rs. 18,000", payoutDate: "2026-03-31", mode: "Bank Transfer", status: "Due" },
  { coach: "Coach Meera", batch: "Intermediate Batch B", amount: "Rs. 24,000", payoutDate: "2026-03-31", mode: "Bank Transfer", status: "Scheduled" },
  { coach: "Coach Aditya", batch: "Advanced Tournament Batch", amount: "Rs. 28,000", payoutDate: "2026-03-29", mode: "UPI", status: "Paid" },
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

function formatRupees(amountInPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);
}

function formatDate(value: string | null) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getMethodLabel(method: ManagedStudentPaymentRow["method"]) {
  if (method === "RAZORPAY") {
    return "Razorpay";
  }

  if (method === "UPI") return "UPI";
  if (method === "CASH") {
    return "Cash";
  }

  return "-";
}

function getStudentStatus(payment: ManagedStudentPaymentRow): Exclude<PaymentStatus, "Scheduled"> {
  if (payment.status === "IN_REVIEW") return "Waiting for Confirmation";
  if (payment.status === "PAID") {
    return "Paid";
  }

  if (payment.dueDate && new Date(payment.dueDate) < new Date(new Date().toDateString())) {
    return "Overdue";
  }

  return "Due";
}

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

function BatchLabel({ batchName, coachName }: { batchName: string; coachName: string }) {
  return (
    <span className="min-w-0 flex-1 text-left">
      <span className="block truncate text-sm font-semibold">{batchName}</span>
      <span className="block truncate text-xs text-muted-foreground">Coach: {coachName}</span>
    </span>
  );
}

export default function PaymentsPage() {
  const user = getStoredUser();
  const isAdmin = user?.role === "ADMIN";
  const isCoach = user?.role === "COACH";
  const [studentPayments, setStudentPayments] = useState<ManagedStudentPaymentsOverview | null>(null);
  const [batchId, setBatchId] = useState("");
  const [batchPickerOpen, setBatchPickerOpen] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [markingPaymentId, setMarkingPaymentId] = useState<number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<ManagedStudentPaymentRow | null>(null);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [reviews, setReviews] = useState<ManagedStudentPaymentRow[]>([]);
  const [proofLoaded, setProofLoaded] = useState(false);
  const reviewing = selectedPayment?.status === "IN_REVIEW";
  const [paymentComment, setPaymentComment] = useState("");
  const batches = studentPayments?.batches ?? [];
  const visibleBatches = isAdmin ? batches.filter((batch) => String(batch.batchId) === batchId) : batches;

  const loadStudentPayments = useCallback(async () => {
    const request = isCoach ? fetchCoachManagedStudentPayments : fetchAdminManagedStudentPayments;
    const [response, queue] = await Promise.all([request(), isAdmin ? fetchReviews() : Promise.resolve([])]);
    setReviews(queue);
    if (isAdmin) {
      const sorted = [...response.batches].sort((a, b) =>
        a.batchName.localeCompare(b.batchName, "en", { numeric: true, sensitivity: "base" }),
      );
      const first = sorted.find((batch) => batch.payments.length > 0) ?? sorted[0];
      setBatchId((current) => sorted.some((batch) => String(batch.batchId) === current)
        ? current : String(first?.batchId ?? ""));
      setStudentPayments({ ...response, batches: sorted });
      return;
    }
    setStudentPayments(response);
  }, [isAdmin, isCoach]);

  useEffect(() => {
    loadStudentPayments()
      .catch((error) => {
        const message = error instanceof Error ? error.message : "Unable to load student payments right now.";
        toast.error(message);
      })
      .finally(() => {
        setLoadingStudents(false);
      });
  }, [loadStudentPayments]);

  function openMarkPaidDialog(payment: ManagedStudentPaymentRow) {
    setProofLoaded(false);
    setSelectedPayment(payment);
    setPaymentComment("");
    setCommentDialogOpen(true);
  }

  async function handleMarkPaid(approve: boolean) {
    if (!selectedPayment) {
      return;
    }

    const comment = paymentComment.trim();
    if (!comment) {
      toast.error("Please enter a comment.");
      return;
    }

    if (comment.length > 500) {
      toast.error("Comment must be 500 characters or fewer.");
      return;
    }

    const payment = selectedPayment;
    setMarkingPaymentId(payment.paymentId);

    try {
      if (reviewing) {
        await reviewPayment(payment, approve, comment);
      } else {
        await markStudentPaymentPaidByAdmin(payment.paymentId, comment);
      }
      toast.success(approve ? "Payment marked as paid." : "Screenshot rejected. The student can submit again.");
      setCommentDialogOpen(false);
      setSelectedPayment(null);
      setPaymentComment("");
      await loadStudentPayments().catch(() => toast.error("Saved. Refresh to see the latest payments."));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to mark payment as paid right now.";
      toast.error(message);
    } finally {
      setMarkingPaymentId(null);
    }
  }

  const studentSummaryCards = [
    {
      title: "Total Collected",
      value: loadingStudents || !studentPayments ? "--" : formatRupees(studentPayments.totalCollectedInPaise),
      tone: "text-foreground",
    },
    {
      title: "Pending Amount",
      value: loadingStudents || !studentPayments ? "--" : formatRupees(studentPayments.pendingInPaise),
      tone: "text-warning",
    },
    {
      title: "Billing Month",
      value: loadingStudents || !studentPayments ? "Loading..." : studentPayments.monthKey,
      tone: "text-muted-foreground",
      compact: true,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Payments</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isCoach ? "Track student fee collections and coach payouts" : "Track student fee collections"}
          </p>
        </div>

        <Tabs defaultValue="students" className="space-y-6">
          {isCoach && (
            <TabsList className="justify-start">
              <TabsTrigger value="students">Students</TabsTrigger>
              <TabsTrigger value="coaches">Coaches</TabsTrigger>
            </TabsList>
          )}

          <TabsContent value="students" className="space-y-6">
            {isAdmin && (
              <Card>
                <CardContent className="space-y-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold">Waiting for Confirmation ({reviews.length})</h2>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => loadStudentPayments().catch(() => toast.error("Refresh failed."))}>Refresh</Button>
                      <Button size="sm" onClick={() => setQrOpen(true)}>Academy QR</Button>
                    </div>
                  </div>
                  {reviews.map((row) => (
                    <div key={row.proofId} className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-sm">
                      <div>
                        <strong>{row.studentName} &middot; {formatRupees(row.amountInPaise)}</strong>
                        <p className="text-muted-foreground">{row.paymentCode} &middot; {row.description} &middot; {formatDate(row.dueDate)}</p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => openMarkPaidDialog(row)}>Review screenshot</Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
            <SummaryCards cards={studentSummaryCards} />

            {isAdmin && batches.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="payment-batch" className="text-sm font-medium">Batch</label>
                <Popover open={batchPickerOpen} onOpenChange={setBatchPickerOpen}>
                  <PopoverTrigger asChild>
                    <Button id="payment-batch" variant="outline" className="h-auto w-full justify-between bg-card py-2 font-normal sm:w-96">
                      {visibleBatches[0] ? <BatchLabel {...visibleBatches[0]} /> : "Select a batch"}
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
                    <Command filter={(_, search, keywords) => {
                      const names = (keywords ?? []).join(" ").toLowerCase();
                      return search.trim().toLowerCase().split(/\s+/).every((term) => names.includes(term)) ? 1 : 0;
                    }}>
                      <CommandInput aria-label="Search by batch or coach name" placeholder="Search by batch or coach name..." />
                      <CommandList className="max-h-64 p-1">
                        <CommandEmpty>No matching batches.</CommandEmpty>
                        {batches.map((batch) => (
                          <CommandItem
                            key={batch.batchId}
                            value={String(batch.batchId)}
                            keywords={[batch.batchName, batch.coachName]}
                            onSelect={(id) => {
                              setBatchId(id);
                              setBatchPickerOpen(false);
                            }}
                          >
                            <BatchLabel {...batch} />
                            {String(batch.batchId) === batchId && <Check className="ml-2 h-4 w-4" />}
                          </CommandItem>
                        ))}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            )}

            {loadingStudents ? (
              <Card className="card-shadow">
                <CardContent className="p-5 text-sm text-muted-foreground">Loading student payments...</CardContent>
              </Card>
            ) : visibleBatches.length > 0 ? (
              visibleBatches.map((batch) => (
                <Card key={batch.batchId} className="card-shadow">
                  <CardContent className="space-y-4 p-0">
                    <div className="flex flex-col gap-2 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-lg font-semibold">{batch.batchName}</h2>
                        <p className="text-sm text-muted-foreground">{batch.schedule}</p>
                      </div>
                      <Badge variant="secondary" className="w-fit border-0 bg-muted text-foreground">
                        {batch.coachName}
                      </Badge>
                    </div>

                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead>Mode</TableHead>
                          <TableHead>Comment</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {batch.payments.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={7} className="py-6 text-center text-muted-foreground">
                              No payment records for this batch this month.
                            </TableCell>
                          </TableRow>
                        )}
                        {batch.payments.map((payment) => (
                          <TableRow key={payment.paymentId}>
                            <TableCell className="font-medium">{payment.studentName}</TableCell>
                            <TableCell>{formatRupees(payment.amountInPaise)}</TableCell>
                            <TableCell className="text-muted-foreground">{formatDate(payment.dueDate)}</TableCell>
                            <TableCell className="text-muted-foreground">{getMethodLabel(payment.method)}</TableCell>
                            <TableCell className="max-w-[260px] text-xs text-muted-foreground">
                              {payment.adminComment?.trim() || "-"}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className={getStatusStyle(getStudentStatus(payment))}>
                                {getStudentStatus(payment)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {payment.status === "PAID" ? (
                                <span className="text-xs text-muted-foreground">Received</span>
                              ) : isAdmin ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs"
                                  disabled={markingPaymentId === payment.paymentId}
                                  onClick={() => openMarkPaidDialog(payment)}
                                >
                                  <CheckCircle className="mr-1 h-3.5 w-3.5" />
                                  {payment.status === "IN_REVIEW" ? "Review screenshot" : "Mark Paid"}
                                </Button>
                              ) : (
                                <span className="text-xs text-muted-foreground">{payment.status === "IN_REVIEW" ? "Awaiting admin" : "Awaiting student"}</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="card-shadow">
                <CardContent className="p-5 text-sm text-muted-foreground">
                  No student payment records available yet.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {isCoach && <TabsContent value="coaches" className="space-y-6">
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
          </TabsContent>}
        </Tabs>

        {isAdmin && <Dialog open={qrOpen} onOpenChange={setQrOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Academy QR</DialogTitle>
              <DialogDescription>All students see this QR. Check the recipient and use a QR without a fixed amount.</DialogDescription>
            </DialogHeader>
            <PaymentImage />
            <ImageUpload onSaved={() => setQrOpen(false)} />
          </DialogContent>
        </Dialog>}

        <Dialog
          open={commentDialogOpen}
          onOpenChange={(open) => {
            setCommentDialogOpen(open);
            if (!open) {
              setSelectedPayment(null);
              setPaymentComment("");
            }
          }}
        >
          <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{reviewing ? "Review UPI payment" : "Mark cash payment as paid"}</DialogTitle>
              <DialogDescription>
                {reviewing ? "Match the reference, amount and recipient against the bank credit. Check for duplicate references. Your comment is visible to the student." : "Add a comment to document the cash collection."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div className="rounded-md border bg-muted/30 p-3 text-sm">
                <p className="font-medium">{selectedPayment?.studentName ?? "Student payment"}</p>
                <p className="text-muted-foreground">
                  {selectedPayment ? `${selectedPayment.paymentCode} · ${formatRupees(selectedPayment.amountInPaise)}` : ""}
                </p>
              </div>

              <div className="space-y-2">
                {reviewing && selectedPayment && <>
                  <p className="text-sm">{selectedPayment.description} &middot; {formatDate(selectedPayment.dueDate)}</p>
                  <PaymentImage key={selectedPayment.proofId} review={selectedPayment} onLoaded={() => setProofLoaded(true)} />
                </>}
                <label className="text-sm font-medium" htmlFor="payment-comment">
                  Comment
                </label>
                <Textarea
                  id="payment-comment"
                  placeholder={reviewing ? "Confirmation note or reason for rejection" : "Cash received at the academy"}
                  value={paymentComment}
                  onChange={(event) => setPaymentComment(event.target.value)}
                  rows={4}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">{paymentComment.trim().length}/500 characters</p>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setCommentDialogOpen(false);
                  setSelectedPayment(null);
                  setPaymentComment("");
                }}
                disabled={markingPaymentId != null}
              >
                Cancel
              </Button>
              {reviewing && <Button variant="destructive" onClick={() => handleMarkPaid(false)}
                disabled={markingPaymentId != null || !paymentComment.trim() || (reviewing && !proofLoaded)}>Reject</Button>}
              <Button
                onClick={() => handleMarkPaid(true)}
                disabled={markingPaymentId != null || !paymentComment.trim() || (reviewing && !proofLoaded)}
              >
                {markingPaymentId != null ? "Saving..." : "Confirm Mark Paid"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
