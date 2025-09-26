import InterviewSession from '@/components/interview-session';
import { type InterviewData } from '@/lib/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { Suspense } from 'react';

function InterviewPageContent({ data }: { data?: string }) {
  if (!data) {
    return (
      <div className="flex h-screen items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Interview data is missing. Please start a new interview from the dashboard.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  let interviewData: InterviewData;
  try {
    interviewData = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
  } catch (error) {
    return (
      <div className="flex h-screen items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Failed to load interview data. It may be corrupted. Please start a new interview.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return <InterviewSession interviewData={interviewData} />;
}


export default function InterviewSessionPage({ searchParams }: { searchParams: { data?: string } }) {
  return (
    <Suspense fallback={<div>Loading interview...</div>}>
      <InterviewPageContent data={searchParams.data} />
    </Suspense>
  );
}
