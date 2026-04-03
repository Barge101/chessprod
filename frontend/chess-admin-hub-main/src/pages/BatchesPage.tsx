import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Batch {
  id: string;
  name: string;
  coach: string;
  timing: string;
  capacity: string;
  fee: string;
  students: string[];
}

const initialBatches: Batch[] = [
  { id: "morning-beginners", name: "Morning Beginners", coach: "GM Rajesh Kumar", timing: "7:00 - 8:30 AM", capacity: "15/20", fee: "Rs 5,000/month", students: ["Aarav Mehta", "Diya Patel", "Karan Singh", "Neha Gupta", "Rohan Das"] },
  { id: "morning-advanced", name: "Morning Advanced", coach: "IM Priya Sharma", timing: "9:00 - 10:30 AM", capacity: "12/15", fee: "Rs 7,000/month", students: ["Arjun Rao", "Kavya Nair", "Siddharth Joshi"] },
  { id: "afternoon-kids", name: "Afternoon Kids", coach: "FM Arjun Nair", timing: "2:00 - 3:30 PM", capacity: "18/20", fee: "Rs 4,000/month", students: ["Ananya Sharma", "Ishaan Verma", "Myra Kapoor"] },
  { id: "evening-intermediate", name: "Evening Intermediate", coach: "GM Rajesh Kumar", timing: "5:00 - 6:30 PM", capacity: "20/20", fee: "Rs 6,000/month", students: ["Aditya Bose", "Priya Reddy"] },
  { id: "evening-advanced", name: "Evening Advanced", coach: "IM Priya Sharma", timing: "7:00 - 8:30 PM", capacity: "14/18", fee: "Rs 7,000/month", students: ["Rahul Menon", "Sneha Iyer"] },
  { id: "weekend-adults", name: "Weekend Adults", coach: "FM Arjun Nair", timing: "Sat-Sun 10:00 AM", capacity: "10/12", fee: "Rs 5,500/month", students: ["Vikram Choudhary", "Pooja Desai"] },
];

const emptyBatchForm = {
  name: "",
  coach: "",
  timing: "",
  capacity: "",
  fee: "",
};

export default function BatchesPage() {
  const [batches, setBatches] = useState(initialBatches);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState(emptyBatchForm);
  const [editForm, setEditForm] = useState(emptyBatchForm);
  const [editStudents, setEditStudents] = useState<string[]>([]);
  const [newStudent, setNewStudent] = useState("");
  const [batchMessage, setBatchMessage] = useState("");

  const selectedBatch = useMemo(
    () => batches.find((batch) => batch.id === selectedBatchId) ?? null,
    [batches, selectedBatchId]
  );

  const handleCreateBatch = () => {
    if (!createForm.name.trim() || !createForm.coach || !createForm.timing.trim() || !createForm.capacity.trim() || !createForm.fee.trim()) {
      toast.error("Please fill all batch details");
      return;
    }

    const newBatch: Batch = {
      id: `${createForm.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      name: createForm.name.trim(),
      coach: createForm.coach,
      timing: createForm.timing.trim(),
      capacity: createForm.capacity.trim(),
      fee: createForm.fee.trim(),
      students: [],
    };

    setBatches((prev) => [...prev, newBatch]);
    setCreateForm(emptyBatchForm);
    setCreateOpen(false);
    toast.success(`Batch "${newBatch.name}" created successfully`);
  };

  const openEditDialog = (batch: Batch) => {
    setSelectedBatchId(batch.id);
    setEditForm({
      name: batch.name,
      coach: batch.coach,
      timing: batch.timing,
      capacity: batch.capacity,
      fee: batch.fee,
    });
    setEditStudents(batch.students);
    setNewStudent("");
    setEditOpen(true);
  };

  const openDeleteDialog = (batch: Batch) => {
    setSelectedBatchId(batch.id);
    setDeleteOpen(true);
  };

  const openMessageDialog = (batch: Batch) => {
    setSelectedBatchId(batch.id);
    setBatchMessage("");
    setMessageOpen(true);
  };

  const handleAddStudent = () => {
    const trimmedStudent = newStudent.trim();

    if (!trimmedStudent) return;
    if (editStudents.some((student) => student.toLowerCase() === trimmedStudent.toLowerCase())) return;

    setEditStudents((prev) => [...prev, trimmedStudent]);
    setNewStudent("");
  };

  const handleRemoveStudent = (studentToRemove: string) => {
    setEditStudents((prev) => prev.filter((student) => student !== studentToRemove));
  };

  const handleSaveEdit = () => {
    if (!selectedBatchId) return;

    if (!editForm.name.trim() || !editForm.coach || !editForm.timing.trim() || !editForm.capacity.trim() || !editForm.fee.trim()) {
      toast.error("Please fill all batch details");
      return;
    }

    setBatches((prev) =>
      prev.map((batch) =>
        batch.id === selectedBatchId
          ? {
              ...batch,
              name: editForm.name.trim(),
              coach: editForm.coach,
              timing: editForm.timing.trim(),
              capacity: editForm.capacity.trim(),
              fee: editForm.fee.trim(),
              students: editStudents,
            }
          : batch
      )
    );

    toast.success(`Batch "${editForm.name}" updated successfully`);
    setEditOpen(false);
    setSelectedBatchId(null);
  };

  const handleDeleteBatch = () => {
    if (!selectedBatch) return;

    setBatches((prev) => prev.filter((batch) => batch.id !== selectedBatch.id));
    toast.success(`Batch "${selectedBatch.name}" deleted successfully`);
    setDeleteOpen(false);
    setSelectedBatchId(null);
  };

  const handleSendMessage = () => {
    if (!selectedBatch || !batchMessage.trim()) return;

    toast.success(`Message prepared for "${selectedBatch.name}"`);
    setMessageOpen(false);
    setBatchMessage("");
    setSelectedBatchId(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Batches</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your coaching batches</p>
          </div>
          <Dialog
            open={createOpen}
            onOpenChange={(open) => {
              setCreateOpen(open);
              if (!open) {
                setCreateForm(emptyBatchForm);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Create New Batch</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Batch</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label>Batch Name</Label>
                  <Input
                    placeholder="e.g., Morning Beginners"
                    className="mt-1.5"
                    value={createForm.name}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Timing</Label>
                    <Input
                      placeholder="7:00 - 8:30 AM"
                      className="mt-1.5"
                      value={createForm.timing}
                      onChange={(e) => setCreateForm((prev) => ({ ...prev, timing: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Capacity</Label>
                    <Input
                      placeholder="15/20"
                      className="mt-1.5"
                      value={createForm.capacity}
                      onChange={(e) => setCreateForm((prev) => ({ ...prev, capacity: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label>Assign Coach</Label>
                  <Select value={createForm.coach} onValueChange={(value) => setCreateForm((prev) => ({ ...prev, coach: value }))}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select coach" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GM Rajesh Kumar">GM Rajesh Kumar</SelectItem>
                      <SelectItem value="IM Priya Sharma">IM Priya Sharma</SelectItem>
                      <SelectItem value="FM Arjun Nair">FM Arjun Nair</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Fee</Label>
                  <Input
                    placeholder="Rs 5,000/month"
                    className="mt-1.5"
                    value={createForm.fee}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, fee: e.target.value }))}
                  />
                </div>
                <Button className="w-full" onClick={handleCreateBatch}>Create Batch</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Batch Name</TableHead>
                  <TableHead>Coach</TableHead>
                  <TableHead>Timing</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Fee</TableHead>
                  <TableHead className="w-[320px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.map((batch) => (
                  <TableRow key={batch.id}>
                    <TableCell className="font-medium">{batch.name}</TableCell>
                    <TableCell>{batch.coach}</TableCell>
                    <TableCell className="text-muted-foreground">{batch.timing}</TableCell>
                    <TableCell>{batch.capacity}</TableCell>
                    <TableCell>{batch.fee}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          style={{ backgroundColor: "#f1f5f9", borderColor: "#cbd5e1", color: "#334155" }}
                          className="hover:opacity-90"
                          onClick={() => openEditDialog(batch)}
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          style={{ backgroundColor: "#eff6ff", borderColor: "#bfdbfe", color: "#1d4ed8" }}
                          className="hover:opacity-90"
                          type="button"
                          onClick={() => openMessageDialog(batch)}
                        >
                          <Send className="h-3.5 w-3.5 mr-1" /> Message
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          style={{ backgroundColor: "#ef4444", color: "#ffffff" }}
                          className="border border-red-500 hover:opacity-90"
                          onClick={() => openDeleteDialog(batch)}
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog
          open={messageOpen}
          onOpenChange={(open) => {
            setMessageOpen(open);
            if (!open) {
              setSelectedBatchId(null);
              setBatchMessage("");
            }
          }}
        >
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Message Batch</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <p className="text-sm text-muted-foreground">
                Write a message for all students in "{selectedBatch?.name}".
              </p>
              <div>
                <Label>Message</Label>
                <Textarea
                  className="mt-1.5 min-h-[140px]"
                  placeholder="Type your message here..."
                  value={batchMessage}
                  onChange={(e) => setBatchMessage(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setMessageOpen(false)}>Cancel</Button>
                <Button onClick={handleSendMessage} disabled={!batchMessage.trim()}>
                  <Send className="h-4 w-4 mr-2" /> Send
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog
          open={editOpen}
          onOpenChange={(open) => {
            setEditOpen(open);
            if (!open) {
              setSelectedBatchId(null);
              setNewStudent("");
            }
          }}
        >
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit Batch</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>Batch Name</Label>
                <Input value={editForm.name} onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))} className="mt-1.5" />
              </div>

              <div>
                <Label>Coach</Label>
                <Select value={editForm.coach} onValueChange={(value) => setEditForm((prev) => ({ ...prev, coach: value }))}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select coach" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GM Rajesh Kumar">GM Rajesh Kumar</SelectItem>
                    <SelectItem value="IM Priya Sharma">IM Priya Sharma</SelectItem>
                    <SelectItem value="FM Arjun Nair">FM Arjun Nair</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Timing</Label>
                  <Input value={editForm.timing} onChange={(e) => setEditForm((prev) => ({ ...prev, timing: e.target.value }))} className="mt-1.5" />
                </div>
                <div>
                  <Label>Capacity</Label>
                  <Input value={editForm.capacity} onChange={(e) => setEditForm((prev) => ({ ...prev, capacity: e.target.value }))} className="mt-1.5" />
                </div>
              </div>

              <div>
                <Label>Fee</Label>
                <Input value={editForm.fee} onChange={(e) => setEditForm((prev) => ({ ...prev, fee: e.target.value }))} className="mt-1.5" />
              </div>

              <div>
                <Label>Manage Students</Label>
                <div className="flex gap-2 mt-1.5">
                  <Input
                    placeholder="Enter student name"
                    value={newStudent}
                    onChange={(e) => setNewStudent(e.target.value)}
                  />
                  <Button type="button" onClick={handleAddStudent}>
                    Add
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  {editStudents.map((student) => (
                    <Badge key={student} variant="outline" className="flex items-center gap-1">
                      {student}
                      <button
                        type="button"
                        className="text-red-500"
                        onClick={() => handleRemoveStudent(student)}
                      >
                        x
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <Button className="w-full" onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog
          open={deleteOpen}
          onOpenChange={(open) => {
            setDeleteOpen(open);
            if (!open) {
              setSelectedBatchId(null);
            }
          }}
        >
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Delete Batch</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <p className="text-sm text-muted-foreground">
                Are you sure you want to delete "{selectedBatch?.name}"? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
                <Button variant="destructive" onClick={handleDeleteBatch}>Delete</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
