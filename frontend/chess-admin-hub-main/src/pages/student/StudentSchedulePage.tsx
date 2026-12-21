import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, User } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchMyBatch, type BatchResponse } from "@/lib/auth";
import { toast } from "sonner";

export default function StudentSchedulePage() {
  const [batch, setBatch] = useState<BatchResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchMyBatch()
      .then((response) => {
        if (active) {
          setBatch(response);
        }
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load your batch.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">My Schedule</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your assigned batch details
          </p>
        </div>

        {loading ? (
          <Card>
            <CardContent className="p-5">
              Loading batch information...
            </CardContent>
          </Card>
        ) : !batch ? (
          <Card>
            <CardContent className="p-5">
              No batch is currently assigned to you.
            </CardContent>
          </Card>
        ) : (
          <Card className="card-shadow">
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{batch.name}</h2>
                <Badge variant="secondary">{batch.type}</Badge>
              </div>

              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{batch.timeSlot}</span>
                </div>

                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>Coach: {batch.coachName}</span>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{batch.students.length} students enrolled</span>
                </div>

                <div>Fee: ₹{batch.monthlyFeeInr / 100} per month</div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
}
