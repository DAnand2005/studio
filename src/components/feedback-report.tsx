'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ThumbsUp, ThumbsDown, Lightbulb, FileText } from 'lucide-react';
import { type FeedbackData } from '@/lib/actions';

export default function FeedbackReport({ feedbackData }: { feedbackData: FeedbackData }) {
  const { feedback, transcript } = feedbackData;

  return (
    <div className="min-h-screen bg-muted/40 p-4 md:p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold md:text-4xl">Your Interview Report</h1>
          <p className="mt-2 text-muted-foreground">
            Here's a breakdown of your performance. Use it to improve for your next real interview!
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <ThumbsUp className="h-6 w-6 text-green-500" />
              <CardTitle>Strengths</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-foreground">{feedback.strengths}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
             <div className="flex items-center gap-3">
              <ThumbsDown className="h-6 w-6 text-red-500" />
              <CardTitle>Areas for Improvement</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-foreground">{feedback.weaknesses}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
             <div className="flex items-center gap-3">
              <Lightbulb className="h-6 w-6 text-yellow-500" />
              <CardTitle>Suggested Improvements</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-foreground">{feedback.suggestedImprovements}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-primary" />
                <CardTitle>Interview Transcript</CardTitle>
            </div>
            <CardDescription>Review the full conversation.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {transcript.map((item, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger className="text-left font-medium">
                    Q{index + 1}: {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="prose prose-sm max-w-none">
                    <p className="italic text-muted-foreground">{item.answer || 'No answer recorded.'}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button asChild>
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
