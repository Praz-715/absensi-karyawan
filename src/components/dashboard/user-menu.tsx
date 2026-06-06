"use client";

import * as React from "react";
import { LogOut, User as UserIcon, Loader2 } from "lucide-react";
import { signOut } from "next-auth/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/lib/format";

export function UserMenu({
  fullName,
  username,
  role,
}: {
  fullName: string;
  username: string;
  role: "ADMIN" | "WORKER";
}) {
  const [pending, setPending] = React.useState(false);

  async function handleLogout() {
    setPending(true);
    // Client-side sign-out is the reliable pattern for a menu button: it clears
    // the session via /api/auth/signout, then performs a hard redirect to /login.
    await signOut({ redirect: false });
    window.location.href = "/login";
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-full p-1 pr-2 outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {getInitials(fullName)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden text-sm font-medium sm:inline">{fullName}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col gap-1">
          <span className="font-medium">{fullName}</span>
          <span className="flex items-center gap-2 text-xs font-normal text-muted-foreground">
            @{username}
            <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
              {role === "ADMIN" ? "Admin" : "Karyawan"}
            </Badge>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="gap-2">
          <UserIcon className="h-4 w-4" /> Profil
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="gap-2"
          disabled={pending}
          onSelect={(e) => {
            e.preventDefault();
            void handleLogout();
          }}
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          {pending ? "Keluar…" : "Keluar"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
