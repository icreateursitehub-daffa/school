import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, GraduationCap, CalendarCheck, FileText } from "lucide-react";
import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome back, {session?.user?.name || "User"}
        </h1>
        <p className="text-slate-500">
          Here is an overview of what is happening in the school today.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Students"
          value="1,245"
          subtitle="+12% from last month"
          icon={<GraduationCap className="h-4 w-4 text-emerald-600" />}
        />
        <MetricCard
          title="Total Teachers"
          value="84"
          subtitle="All positions filled"
          icon={<Users className="h-4 w-4 text-emerald-600" />}
        />
        <MetricCard
          title="Today's Attendance"
          value="96.5%"
          subtitle="+2.1% from yesterday"
          icon={<CalendarCheck className="h-4 w-4 text-emerald-600" />}
        />
        <MetricCard
          title="Upcoming Exams"
          value="Mid-Terms"
          subtitle="Starts in 14 days"
          icon={<FileText className="h-4 w-4 text-emerald-600" />}
        />
      </div>
      
      {/* Additional dashboard sections would go here (e.g. recent activity, charts) */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Attendance Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center border-t bg-slate-50">
            <p className="text-sm text-slate-500">Chart Visualization Goes Here</p>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="border-t pt-4">
            <div className="space-y-4">
              <ActivityItem text="Form 4 mock exam results published." time="2 hours ago" />
              <ActivityItem text="New fee structure approved for Term 2." time="5 hours ago" />
              <ActivityItem text="12 new students admitted to Standard 1." time="Yesterday" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, subtitle, icon }: { title: string, value: string, subtitle: string, icon: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-slate-500">{title}</CardTitle>
        <div className="h-8 w-8 rounded-full bg-emerald-50 flex items-center justify-center">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ text, time }: { text: string, time: string }) {
  return (
    <div className="flex flex-col gap-1 border-b pb-3 last:border-0 last:pb-0">
      <p className="text-sm text-slate-800">{text}</p>
      <span className="text-xs text-slate-500">{time}</span>
    </div>
  );
}
