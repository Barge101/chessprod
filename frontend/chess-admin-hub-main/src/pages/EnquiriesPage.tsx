import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/sonner";
import { fetchAllEnquiries, updateEnquiryStatus, type EnquiryResponse, type EnquiryStatus } from "@/lib/auth";

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryResponse[]>([]);
  const [loading, setLoading] = useState(true);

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

  async function updateStatus(id: number, status: EnquiryStatus) {
    try {
      const updated = await updateEnquiryStatus(id, status);
      setEnquiries((current) => current.map((item) => item.id === id ? updated : item));
      toast.success("Enquiry status updated.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update enquiry.";
      toast.error(message);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Enquiries</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {loading ? "Loading enquiries..." : `${enquiries.length} enquiries`}
          </p>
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
                      <Badge variant="secondary">{enquiry.status.replace("_", " ")}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(enquiry.createdAt))}
                    </TableCell>
                    <TableCell className="text-right">
                      <select
                        value={enquiry.status}
                        onChange={(event) => updateStatus(enquiry.id, event.target.value as EnquiryStatus)}
                        className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                        aria-label={`Update status for ${enquiry.studentName}`}
                      >
                        <option value="NEW">New</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="ENROLLED">Enrolled</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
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
