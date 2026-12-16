import { Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ADVISOR, SHARE_OPTIONS, type ShareKey } from "@/lib/swbcs-data";
import { useSwbcs } from "@/lib/swbcs-store";

/** Privacy card: everything stays private until the student picks items and confirms consent. */
export function SharingCard() {
  const { shared, setShared } = useSwbcs();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ShareKey[]>(shared);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setDraft(shared);
      setConsent(false);
      setError("");
    }
  }

  function toggle(key: ShareKey, checked: boolean) {
    setDraft((list) => (checked ? [...list, key] : list.filter((k) => k !== key)));
  }

  function save() {
    if (draft.length === 0) {
      setError("Choose at least one item to share, or cancel.");
      return;
    }
    if (!consent) {
      setError("Please confirm your consent before sharing.");
      return;
    }
    setShared(draft);
    setOpen(false);
    toast.success("Information Shared Successfully");
  }

  function withdraw() {
    setShared([]);
    setOpen(false);
    toast.success("Sharing turned off. Your advisor can no longer see anything.");
  }

  const sharing = shared.length > 0;

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          {sharing ? <ShieldCheck className="size-4" aria-hidden /> : <Lock className="size-4" aria-hidden />}
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold">Privacy & advisor sharing</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {sharing
              ? `${ADVISOR.name} can see ${shared.length} item${shared.length === 1 ? "" : "s"} you chose.`
              : "Private: only you can see your data."}
          </p>
        </div>
      </div>
      {sharing ? (
        <ul className="mt-3 space-y-1 text-sm">
          {SHARE_OPTIONS.filter((o) => shared.includes(o.key)).map((o) => (
            <li key={o.key} className="text-muted-foreground">
              • {o.label}
            </li>
          ))}
        </ul>
      ) : null}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="mt-4">
            {sharing ? "Manage sharing" : "Share with my advisor"}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share with {ADVISOR.name}</DialogTitle>
            <DialogDescription>
              Choose exactly what your academic advisor can see. You can withdraw access at any
              time.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {SHARE_OPTIONS.map((o) => (
              <div key={o.key} className="flex items-start gap-3 rounded-lg border p-3">
                <Checkbox
                  id={`share-${o.key}`}
                  checked={draft.includes(o.key)}
                  onCheckedChange={(c) => toggle(o.key, c === true)}
                  className="mt-0.5"
                />
                <div>
                  <Label htmlFor={`share-${o.key}`}>{o.label}</Label>
                  <p className="mt-1 text-xs text-muted-foreground">{o.hint}</p>
                </div>
              </div>
            ))}
            <div className="flex items-start gap-3 pt-1">
              <Checkbox
                id="share-consent"
                checked={consent}
                onCheckedChange={(c) => setConsent(c === true)}
                className="mt-0.5"
              />
              <Label htmlFor="share-consent" className="leading-snug">
                I agree to share the selected information with my advisor.
              </Label>
            </div>
            {error ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {error}
              </p>
            ) : null}
          </div>
          <DialogFooter className="gap-2">
            {sharing ? (
              <Button variant="ghost" className="sm:mr-auto" onClick={withdraw}>
                Withdraw access
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>Confirm & share</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
