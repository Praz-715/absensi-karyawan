"use client";

import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Sparkles, UserPlus, Pencil } from "lucide-react";
import { toast } from "sonner";
import {
  createUserSchema,
  type CreateUserInput,
  type UpdateUserInput,
} from "@/lib/validations";
import { createUser, updateUser } from "@/app/actions/users";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type EditUser = {
  id: string;
  fullName: string;
  username: string;
  role: "ADMIN" | "WORKER";
};

export function UserFormDialog({
  mode,
  user,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
}: {
  mode: "create" | "edit";
  user?: EditUser;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? (setControlledOpen ?? (() => {})) : setInternalOpen;
  const [pending, startTransition] = React.useTransition();
  const isEdit = mode === "edit";

  const editResolver = zodResolver(
    createUserSchema.extend({ password: createUserSchema.shape.password.optional() })
  ) as Resolver<CreateUserInput>;

  const form = useForm<CreateUserInput>({
    resolver: isEdit ? editResolver : (zodResolver(createUserSchema) as Resolver<CreateUserInput>),
    defaultValues: {
      fullName: user?.fullName ?? "",
      username: user?.username ?? "",
      password: "",
      role: user?.role ?? "WORKER",
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        fullName: user?.fullName ?? "",
        username: user?.username ?? "",
        password: "",
        role: user?.role ?? "WORKER",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function onSubmit(values: CreateUserInput) {
    startTransition(async () => {
      const result = isEdit
        ? await updateUser({
            id: user!.id,
            fullName: values.fullName,
            username: values.username,
            role: values.role,
          } satisfies UpdateUserInput)
        : await createUser(values);

      if (result.success) {
        toast.success(isEdit ? "Karyawan diperbarui" : "Karyawan ditambahkan");
        setOpen(false);
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {isEdit ? <Pencil className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
          </div>
          <DialogTitle>{isEdit ? "Edit Karyawan" : "Tambah Karyawan"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Perbarui detail akun karyawan."
              : "Buat akun baru untuk karyawan atau admin."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nama Lengkap</Label>
            <Input id="fullName" disabled={pending} {...form.register("fullName")} />
            {form.formState.errors.fullName && (
              <p className="text-xs text-destructive">
                {form.formState.errors.fullName.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" disabled={pending} {...form.register("username")} />
            {form.formState.errors.username && (
              <p className="text-xs text-destructive">
                {form.formState.errors.username.message}
              </p>
            )}
          </div>

          {!isEdit && (
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="flex gap-2">
                <Input
                  id="password"
                  type="text"
                  disabled={pending}
                  placeholder="Minimal 8 karakter"
                  {...form.register("password")}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title="Buat password acak"
                  onClick={() =>
                    form.setValue("password", generatePassword(), {
                      shouldValidate: true,
                    })
                  }
                >
                  <Sparkles className="h-4 w-4" />
                </Button>
              </div>
              {form.formState.errors.password && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label>Role</Label>
            <Select
              value={form.watch("role")}
              onValueChange={(v) => form.setValue("role", v as "ADMIN" | "WORKER")}
              disabled={pending}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="WORKER">Karyawan</SelectItem>
                <SelectItem value="ADMIN">Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Simpan" : "Tambah"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
