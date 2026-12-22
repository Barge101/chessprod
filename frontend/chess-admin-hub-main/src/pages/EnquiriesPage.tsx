import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/sonner";
import { fetchAllEnquiries, updateEnquiryStatus, type EnquiryResponse, type EnquiryStatus } from "@/lib/auth";

const statuses = {
  NEW: { label: "New", color: "bg-blue-100 text-blue-800" },
  IN_PROGRESS: { label: "In Progress", color: "bg-amber-100 text-amber-900" },
  ENROLLED: { label: "Enrolled", color: "bg-emerald-100 text-emerald-800" },
  REJECTED: { label: "Rejected", color: "bg-rose-100 text-rose-800" },
} satisfies Record<EnquiryStatus, { label: string; color: string }>;

function StatusBadge({ status }: { status: EnquiryStatus }) {
  const { label, color } = statuses[status];
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>{label}</span>;
}

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const [drafts, setDrafts] = useState<Partial<Record<number, EnquiryStatus>>>({});
  const [saving, setSaving] = useState(false);
  const changes = enquiries.filter(({ id, status }) => drafts[id] && drafts[id] !== status);

  useEffect(() => {
    let active = true;

    fetchAllEnquiries()
      .then((response) => {
        if (active) setEnquiries(response);
      })
      .catch((error) => {
        if (active) {
          const message = error instanceof Error ? error.message : "Unable to load enquiries.";
          toast.error(message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function saveChanges() {
    if (saving || !changes.length) return;
    setSaving(true);
    try {
      const results = await Promise.allSettled(
        changes.map(({ id }) => updateEnquiryStatus(id, drafts[id]!)),
      );
      const saved = new Map<number, EnquiryResponse>();
      for (const result of results) {
        if (result.status === "fulfilled") saved.set(result.value.id, result.value);
      }
      setEnquiries((current) => current.map((item) => saved.get(item.id) ?? item));
      setDrafts((current) => {
        const remaining = { ...current };
        saved.forEach((_, id) => delete remaining[id]);
        return remaining;
      });
      const failed = changes.length - saved.size;
      if (failed) {
        toast.error(`${failed} status update${failed === 1 ? "" : "s"} failed. Please retry the unsaved changes.`);
      } else {
        toast.success("Enquiry changes saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Enquiries</h1>
            <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
              {loading ? "Loading enquiries..." : `${enquiries.length} enquiries`}
              {changes.length > 0 && ` · ${changes.length} unsaved change${changes.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <Button onClick={saveChanges} disabled={saving || !changes.length}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-0">
            {loading ? (
              <div className="px-6 py-12 text-center text-sm text-muted-foreground">Loading enquiries...</div>
            ) : enquiries.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-muted-foreground">No enquiries received yet.</div>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enquiries.map((enquiry) => (
                  <TableRow key={enquiry.id}>
                    <TableCell className="font-medium">{enquiry.studentName}</TableCell>
                    <TableCell className="text-muted-foreground">{enquiry.whatsappNumber}</TableCell>
                    <TableCell className="text-muted-foreground">{enquiry.age ?? "-"}</TableCell>
                    <TableCell className="max-w-[180px] truncate text-muted-foreground">{enquiry.address || "-"}</TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">{enquiry.message}</TableCell>
                    <TableCell>
                      <StatusBadge status={enquiry.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(enquiry.createdAt))}
                    </TableCell>
                    <TableCell className="text-right">
                      <Select
                        value={drafts[enquiry.id] ?? enquiry.status}
                        disabled={saving}
                        onValueChange={(status: EnquiryStatus) =>
                          setDrafts((current) => ({ ...current, [enquiry.id]: status }))
                        }
                      >
                        <SelectTrigger
                          aria-label={`Update status for ${enquiry.studentName}`}
                          className="ml-auto w-40 data-[changed=true]:border-primary"
                          data-changed={drafts[enquiry.id] !== undefined && drafts[enquiry.id] !== enquiry.status}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(Object.keys(statuses) as EnquiryStatus[]).map((status) => (
                            <SelectItem key={status} value={status}>
                              <StatusBadge status={status} />
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
