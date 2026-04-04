import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fetchAllBatches, getStoredUser, type BatchResponse, type UserProfileResponse } from "@/lib/auth";
import { toast } from "@/components/ui/sonner";

interface CoachBatchesLocationState {
  coachName?: string;
}

export default function BatchesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { coachId } = useParams<{ coachId?: string }>();
  const user = getStoredUser() as (ReturnType<typeof getStoredUser> & Partial<UserProfileResponse>) | null;
  const isCoach = user?.role === "COACH";
  const selectedCoachId = coachId ? Number(coachId) : null;
  const selectedCoachName = (location.state as CoachBatchesLocationState | null)?.coachName;

  const [batches, setBatches] = useState<BatchResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isCoach) {
      setLoading(false);
      return;
    }

    let active = true;

    fetchAllBatches()
      .then((response) => {
        if (!active) {
          return;
        }

        setBatches(response);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        const message = error instanceof Error ? error.message : "Unable to load batches right now.";
        toast.error(message);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isCoach]);

  const visibleBatches = useMemo(() => {
    if (selectedCoachId) {
      return batches.filter((batch) => batch.coachId === selectedCoachId);
    }

    if (isCoach) {
      if (!user?.batchId || !user.batchName || !user.id) {
        return [];
      }

      return [
        {
          id: user.batchId,
          name: user.batchName,
          coachId: user.id,
          coachName: `${user.firstName} ${user.lastName}`.trim(),
        },
      ];
    }

    return batches;
  }, [batches, isCoach, selectedCoachId, user]);

  const title = selectedCoachId
    ? selectedCoachName
      ? `${selectedCoachName} Batches`
      : "Coach Batches"
    : isCoach
      ? "My Batches"
      : "Batches";

  const description = selectedCoachId
    ? "Batches assigned to the selected coach."
    : isCoach
      ? "Your currently assigned batches."
      : "Manage your coaching batches.";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>

          {selectedCoachId ? (
            <Button variant="outline" onClick={() => navigate("/coaches")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Coaches
            </Button>
          ) : null}
        </div>

        <Card className="card-shadow">
          <CardContent className="p-0">
            {visibleBatches.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch Name</TableHead>
                    <TableHead>Coach</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleBatches.map((batch) => (
                    <TableRow key={batch.id}>
                      <TableCell className="font-medium">{batch.name}</TableCell>
                      <TableCell>{batch.coachName}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="border-0 bg-success/10 text-success">
                          Active
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="px-6 py-14 text-center">
                <h3 className="text-lg font-semibold">
                  {loading ? "Loading batches..." : "No batches to display"}
                </h3>
                <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
                  {loading
                    ? "Fetching batches from the backend."
                    : selectedCoachId
                      ? "This coach does not have any batches assigned yet."
                      : isCoach
                        ? "No batches are assigned to your account yet."
                        : "No batch records were returned by the backend yet."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
