"use client";

import { LogOut, Bell, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";

type HeaderProps = {
  userName?: string;
  email?: string;
}

export function Header({ userName, email }: HeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-800 md:hidden">EduHub TZ</h2>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative text-slate-500 hover:text-slate-900">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </Button>
        <div className="flex items-center gap-3 border-l pl-4">
          <div className="flex flex-col text-right">
            <span className="text-sm font-medium text-slate-900">{userName || "User"}</span>
            <span className="text-xs text-slate-500">{email}</span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <UserIcon className="h-5 w-5" />
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-slate-500 hover:text-red-600"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
