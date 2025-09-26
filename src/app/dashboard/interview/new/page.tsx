'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createInterview } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Loader2 } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing & Preparing...
        </>
      ) : (
        'Start Interview'
      )}
    </Button>
  );
}

export default function NewInterviewPage() {
  const initialState = {};
  const [state, dispatch] = useActionState(createInterview, initialState);

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Prepare for Your Interview</CardTitle>
          <CardDescription>
            Upload your resume and the job description to get started. Our AI will tailor the interview to your profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={dispatch} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="resume">Resume (PDF or DOCX)</Label>
              <Input id="resume" name="resume" type="file" required accept=".pdf,.docx" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobDescription">Job Description (Optional)</Label>
              <Textarea
                id="jobDescription"
                name="jobDescription"
                placeholder="Paste the job description here..."
                className="min-h-[200px]"
              />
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
        </CardContent>
      </Card>
    </div>
  );
}
