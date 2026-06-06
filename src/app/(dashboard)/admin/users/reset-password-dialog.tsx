"use client";

import * as React from "react";
import { Copy, Check, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { resetPassword } from "@/app/actions/users";
import { generatePassword } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function ResetPasswordDialog({
  userId,
  fullName,
  open,
  onOpenChange,
}: {
  userId: string;
  fullName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [password, setPassword] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    if (open) {
      setPassword(generatePassword());
      setCopied(false);
    }
  }, [open]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Gagal menyalin");
    }
  }

  function onConfirm() {
    startTransition(async () => {
      const result = await resetPassword({ id: userId, password });
      if (result.success) {
        toast.success("Password berhasil direset", {
          description: "Bagikan password baru ke karyawan.",
        });
        onOpenChange(false);
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-xl bg-warning/15 text-warning">
            <KeyRound className="h-5 w-5" />
          </div>
          <DialogTitle>Reset Password</DialogTitle>
          <DialogDescription>
            Buat password baru untuk{" "}
            <span className="font-medium text-foreground">{fullName}</span>.
            Password lama akan langsung tidak berlaku.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="newpass">Password baru</Label>
          <div className="flex gap-2">
            <Input
              id="newpass"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="font-mono"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              title="Buat ulang"
              onClick={() => setPassword(generatePassword())}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              title="Salin"
              onClick={copy}
            >
              {copied ? (
                <Check className="h-4 w-4 text-success" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Minimal 8 karakter. Simpan password ini — tidak akan ditampilkan lagi.
          </p>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={pending}>
            Batal
          </Button>
          <Button onClick={onConfirm} disabled={pending || password.length < 8}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Reset Password
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
