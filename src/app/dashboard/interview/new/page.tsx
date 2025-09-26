'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { scheduleInterview } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useSession } from '@/components/session-provider';
import { useEffect, useState } from 'react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Scheduling...
        </>
      ) : (
        'Schedule Interview'
      )}
    </Button>
  );
}

export default function NewInterviewPage() {
  const initialState = { error: undefined, success: false };
  const [state, dispatch] = useActionState(scheduleInterview, initialState);
  const { user } = useSession();
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Schedule Your Mock Interview</CardTitle>
          <CardDescription>
            Book a slot for your interview. We'll email you a reminder 3 hours before.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state?.success ? (
             <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-dashed bg-muted/50 p-8 text-center">
                <CheckCircle className="h-12 w-12 text-green-500" />
                <h3 className="text-xl font-semibold">Interview Scheduled!</h3>
                <p className="text-muted-foreground">You'll receive a confirmation email shortly. You can see your upcoming interviews on your schedule page.</p>
                <div className="flex gap-4">
                    <Button asChild>
                        <Link href="/dashboard/schedule">View Schedule</Link>
                    </Button>
                    <Button variant="outline" onClick={() => window.location.reload()}>
                        Schedule Another
                    </Button>
                </div>
            </div>
          ) : (
            <form action={dispatch} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input id="role" name="role" type="text" placeholder="e.g., Senior Frontend Developer" required />
              </div>
  
              <div className="space-y-2">
                <Label htmlFor="datetime">Interview Date & Time</Label>
                <Input id="datetime" name="datetime" type="datetime-local" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email for Reminder</Label>
                <Input id="email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
              
              {state?.error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{state.error}</AlertDescription>
                </Alert>
              )}
              
              <SubmitButton />
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
