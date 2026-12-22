import { useEffect, useState } from "react";
import { paymentImage, uploadPaymentImage, type ManagedStudentPaymentRow } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";

export function PaymentImage({ review, onLoaded }: {
  review?: ManagedStudentPaymentRow;
  onLoaded?: () => void;
}) {
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("Loading image...");
  useEffect(() => {
    let active = true;
    let src = "";
    setUrl("");
    setMessage("Loading image...");
    paymentImage(review).then((blob) => {
      if (!active) return;
      if (!blob) return setMessage("The academy has not added a QR yet. Please contact the admin.");
      src = URL.createObjectURL(blob);
      setUrl(src);
    }).catch(() => active && setMessage("Image unavailable. Close and try again."));
    return () => {
      active = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [review]);

  if (!url) return <p className="text-sm text-muted-foreground">{message}</p>;
  return <a href={url} target="_blank" rel="noreferrer" title="View full size">
    <img className="mx-auto max-h-[40vh] rounded-md object-contain" src={url}
      onLoad={onLoaded} alt={review ? "Payment screenshot" : "Academy UPI QR code"} />
  </a>;
}

export function ImageUpload({ paymentId, onSaved }: { paymentId?: number; onSaved: () => void }) {
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function submit() {
    if (!file || busy) return;
    setBusy(true);
    try {
      await uploadPaymentImage(file, paymentId);
      toast.success(paymentId === undefined ? "Academy QR saved." : "Screenshot submitted for confirmation.");
      onSaved();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="space-y-3">
    <label className="block text-sm font-medium">
      Choose one PNG or JPG (up to 5 MB)
      <input className="mt-2 block w-full rounded-md border p-2" type="file" accept="image/png,image/jpeg"
        disabled={busy} onChange={(event) => {
          const selected = event.target.files?.[0];
          if (!selected) return;
          if (!["image/jpeg", "image/png"].includes(selected.type) || selected.size > 5 * 1024 * 1024) {
            event.target.value = "";
            setFile(undefined);
            toast.error("Select one PNG or JPG up to 5 MB.");
            return;
          }
          setFile(selected);
        }} />
    </label>
    {file && <img className="mx-auto max-h-[32vh] object-contain" alt="Upload preview" src={preview} />}
    <Button className="w-full" disabled={!file || busy} onClick={submit}>
      {busy ? "Uploading..." : paymentId === undefined ? "Save QR for all students" : "Submit screenshot"}
    </Button>
  </div>;
}
