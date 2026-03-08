import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Megaphone, Mail, MessageSquare, Send, Clock, Users } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function AnnouncementsPage() {
    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Communications Center</h1>
                    <p className="text-sm text-slate-500">Broadcast announcements via App, Email, and SMS to Parents and Staff.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline"><Clock className="mr-2 h-4 w-4" /> Scheduled Drafts</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Compose Message Section */}
                <Card className="lg:col-span-2 shadow-sm border-slate-200">
                    <CardHeader className="border-b bg-slate-50/50 pb-4">
                        <CardTitle className="text-lg flex items-center gap-2"><Megaphone className="h-5 w-5 text-emerald-600" /> New Broadcast</CardTitle>
                        <CardDescription>Target specific groups or the entire school network.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-5">
                        <div className="space-y-2">
                            <Label>Target Audience</Label>
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-700 cursor-pointer">All Parents</Badge>
                                <Badge variant="outline" className="cursor-pointer hover:bg-slate-50">All Teachers</Badge>
                                <Badge variant="outline" className="cursor-pointer hover:bg-slate-50">Specific Class (e.g. Form 4)</Badge>
                                <Badge variant="outline" className="cursor-pointer hover:bg-slate-50">Fee Defaulters</Badge>
                            </div>
                        </div>

                        <div className="space-y-2 pt-2">
                            <Label htmlFor="subject">Subject / Title</Label>
                            <Input id="subject" placeholder="e.g., Mid-Term Break Notice" className="bg-white" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="message">Message Body</Label>
                            <Textarea 
                                id="message" 
                                placeholder="Dear Parents, please be informed that..." 
                                className="min-h-[160px] resize-y bg-white text-base"
                            />
                            <p className="text-xs text-slate-400 text-right">0 / 500 characters</p>
                        </div>

                        <div className="pt-2 border-t flex flex-col sm:flex-row gap-6">
                            <div className="flex items-center space-x-2">
                                <Switch id="send-app" defaultChecked />
                                <Label htmlFor="send-app" className="flex items-center gap-1 cursor-pointer"><Users className="h-4 w-4 text-emerald-600" /> In-App Notice</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch id="send-email" defaultChecked />
                                <Label htmlFor="send-email" className="flex items-center gap-1 cursor-pointer"><Mail className="h-4 w-4 text-blue-500" /> Email Blast</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch id="send-sms" />
                                <Label htmlFor="send-sms" className="flex items-center gap-1 cursor-pointer"><MessageSquare className="h-4 w-4 text-purple-500" /> Premium SMS</Label>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-slate-50 border-t justify-end gap-3 pt-4 pb-4">
                        <Button variant="ghost" className="text-slate-500">Save Draft</Button>
                        <Button className="bg-emerald-600 hover:bg-emerald-700 font-medium">
                            <Send className="mr-2 h-4 w-4" /> Send Broadcast Now
                        </Button>
                    </CardFooter>
                </Card>

                {/* Broadcast History */}
                <Card className="shadow-sm border-slate-200">
                    <CardHeader className="pb-3 border-b">
                        <CardTitle className="text-base text-slate-800">Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-slate-100">
                            {[
                                { title: "Form 4 Mock Exams Schedule", audience: "Form 4 Parents", date: "Today, 09:00 AM", type: "App & Email", color: "bg-emerald-50 text-emerald-700" },
                                { title: "Term 1 Fee Reminders", audience: "Defaulters", date: "Yesterday, 14:30 PM", type: "SMS Only", color: "bg-purple-50 text-purple-700" },
                                { title: "Staff Meeting Notice", audience: "All Teachers", date: "Mon, 08:00 AM", type: "App Notice", color: "bg-blue-50 text-blue-700" },
                            ].map((item, idx) => (
                                <div key={idx} className="p-4 hover:bg-slate-50 cursor-pointer transition-colors">
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className="font-semibold text-slate-800 text-sm line-clamp-1">{item.title}</h4>
                                    </div>
                                    <p className="text-xs text-slate-500 mb-2">Sent to: <span className="font-medium text-slate-700">{item.audience}</span></p>
                                    <div className="flex justify-between items-center text-[11px]">
                                        <span className={`px-2 py-0.5 rounded-full font-medium ${item.color}`}>{item.type}</span>
                                        <span className="text-slate-400">{item.date}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-3 text-center border-t bg-slate-50/50">
                            <Button variant="link" size="sm" className="text-emerald-700 text-xs h-auto py-0">View All Architecture</Button>
                        </div>
                    </CardContent>
                </Card>

            </div>
        </div>
    )
}
