import FeedbackReport from '@/components/feedback-report';
import { type FeedbackData } from '@/lib/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { Suspense } from 'react';

function ResultsPageContent({ data }: { data?: string }) {
  if (!data) {
    return (
      <div className="flex h-screen items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Feedback data is missing. Please complete an interview to view your results.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  let feedbackData: FeedbackData;
  try {
    feedbackData = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
  } catch (error) {
    return (
      <div className="flex h-screen items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Failed to load feedback data. It may be corrupted. Please try another interview.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return <FeedbackReport feedbackData={feedbackData} />;
}

export default function InterviewResultsPage({ searchParams }: { searchParams: { data?: string } }) {
  return (
    <Suspense fallback={<div>Loading feedback report...</div>}>
      <ResultsPageContent data={searchParams.data} />
    </Suspense>
  );
}
