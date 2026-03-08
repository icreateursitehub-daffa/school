"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  Home, 
  Users, 
  GraduationCap, 
  CalendarDays, 
  FileText, 
  CreditCard,
  Megaphone,
  Settings 
} from "lucide-react";

type SidebarProps = {
  role?: string;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  // Define navigation based on the user's role. Replace with exact paths.
  const navItems = [
    { href: "/dashboard", icon: Home, label: "Overview", roles: ["SUPERADMIN", "ADMIN", "TEACHER", "STUDENT", "PARENT"] },
    { href: "/dashboard/users", icon: Users, label: "Users", roles: ["SUPERADMIN"] },
    { href: "/dashboard/students", icon: GraduationCap, label: "Students", roles: ["ADMIN", "TEACHER"] },
    { href: "/dashboard/classes", icon: CalendarDays, label: "Classes & Streams", roles: ["ADMIN"] },
    { href: "/dashboard/attendance", icon: CalendarDays, label: "Attendance", roles: ["ADMIN", "TEACHER"] },
    { href: "/dashboard/exams", icon: FileText, label: "Exams & Marks", roles: ["ADMIN", "TEACHER"] },
    { href: "/dashboard/fees", icon: CreditCard, label: "Fees", roles: ["ADMIN", "PARENT"] },
    { href: "/dashboard/announcements", icon: Megaphone, label: "Announcements", roles: ["SUPERADMIN", "ADMIN"] },
    { href: "/dashboard/settings", icon: Settings, label: "Settings", roles: ["SUPERADMIN", "ADMIN"] },
  ];

  const allowedNavs = navItems.filter((item) => role && item.roles.includes(role));

  return (
    <div className="flex h-full w-64 flex-col bg-slate-900 text-white shadow-xl">
      <div className="flex h-16 items-center justify-center border-b border-slate-700 px-6">
        <h1 className="text-lg font-bold tracking-wider text-emerald-400">EduHub TZ</h1>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="flex flex-col space-y-1 px-3">
          {allowedNavs.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-emerald-600/90 text-white" 
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-slate-700">
        <div className="rounded-lg bg-slate-800 p-3 text-xs text-slate-400">
          <p>Logged in as: <span className="font-bold text-white uppercase">{role}</span></p>
        </div>
      </div>
    </div>
  );
}
