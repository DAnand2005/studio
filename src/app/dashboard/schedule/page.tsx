import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Video } from 'lucide-react';

// In a real app, this data would come from a database.
const mockScheduledInterviews = [
    {
        id: '5',
        role: 'Senior Backend Engineer',
        date: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        status: 'Scheduled',
    },
    {
        id: '6',
        role: 'DevOps Specialist',
        date: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        status: 'Scheduled',
    }
];

export default function SchedulePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center">
          <h1 className="text-lg font-semibold md:text-2xl">My Schedule</h1>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Mock Interviews</CardTitle>
            <CardDescription>Here are your scheduled interviews. You will receive an email reminder 3 hours before each session.</CardDescription>
          </CardHeader>
          <CardContent>
            {mockScheduledInterviews.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                        <span className="sr-only">Actions</span>
                    </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {mockScheduledInterviews.map((interview) => (
                    <TableRow key={interview.id}>
                        <TableCell className="font-medium">{interview.role}</TableCell>
                        <TableCell>{format(interview.date, "PPP p")}</TableCell>
                        <TableCell>
                            <Badge variant="secondary">{interview.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                        <Button variant="outline" size="sm" asChild>
                            {/* This would link to the session page when it's time */}
                            <Link href="#">
                                <Video className="mr-2 h-4 w-4" />
                                Join
                            </Link>
                        </Button>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            ) : (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">You have no upcoming interviews scheduled.</p>
                    <Button asChild className="mt-4">
                        <Link href="/dashboard/interview/new">Schedule a New Interview</Link>
                    </Button>
                </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
