import { PrismaClient } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, Plus } from "lucide-react";

const prisma = new PrismaClient();

export default async function ClassesPage() {
  // Mock data for sandbox UI as setting up complete relations requires complex forms
  const classes = [
    { id: "1", name: "Standard 1", level: 1, streams: ["A", "B", "C"], students: 120 },
    { id: "2", name: "Standard 2", level: 2, streams: ["A", "B", "C"], students: 115 },
    { id: "3", name: "Standard 3", level: 3, streams: ["A", "B"], students: 85 },
    { id: "8", name: "Form 1", level: 8, streams: ["Arts", "Science", "Business"], students: 140 },
    { id: "11", name: "Form 4", level: 11, streams: ["Science", "Arts"], students: 95 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Academic Classes</h1>
          <p className="text-sm text-slate-500">Manage Tanzanian curriculum structures (Standards & Forms).</p>
        </div>
        
        <Button className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="mr-2 h-4 w-4" />
          Add Class / Stream
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {classes.map((cls) => (
          <Card key={cls.id} className="hover:border-emerald-500/50 transition-colors cursor-pointer">
            <CardHeader className="pb-3 border-b">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <CardTitle className="text-lg text-slate-900">{cls.name}</CardTitle>
                  <CardDescription>Academic Level: {cls.level}</CardDescription>
                </div>
                <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <BookOpen className="h-5 w-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total Students</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  {cls.students}
                </span>
              </div>
              
              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Streams</span>
                <div className="flex flex-wrap gap-2">
                  {cls.streams.map(str => (
                    <span key={str} className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs rounded-md font-medium">
                      {str}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
