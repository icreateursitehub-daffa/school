import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      {/* Sidebar hidden on small screens for brevity, would usually use Shadcn Sheet for mobile */}
      <div className="hidden md:block">
        <Sidebar role={session.user.role} />
      </div>
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header 
          userName={session.user.name ?? "User"} 
          email={session.user.email ?? ""}
        />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
