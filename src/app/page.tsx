import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud, Bot, FileText, Star } from 'lucide-react';
import AppHeader from '@/components/app-header';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-image');

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">
        <section className="relative w-full py-20 md:py-32 lg:py-40">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              priority
              data-ai-hint={heroImage.imageHint}
            />
          )}
          <div className="absolute inset-0 bg-primary/80" />
          <div className="container relative z-10 px-4 md:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-extrabold tracking-tight text-primary-foreground sm:text-5xl md:text-6xl">
                Ace Your Next Interview with <span className="text-accent">AISpeak</span>
              </h1>
              <p className="mt-6 text-lg text-primary-foreground/90 md:text-xl">
                Practice your interview skills with our AI-powered platform. Get instant feedback, analyze your performance, and land your dream job.
              </p>
              <div className="mt-10">
                <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link href="/dashboard">Get Started for Free</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full bg-background py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                How It Works
              </h2>
              <p className="mt-4 text-muted-foreground">
                A simple, three-step process to boost your interview confidence.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <Card className="flex flex-col">
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="rounded-full bg-primary p-3">
                    <UploadCloud className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <CardTitle>1. Upload Your Resume</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Provide your resume and optionally a job description. Our AI parses your documents to tailor the interview questions specifically for you.
                  </p>
                </CardContent>
              </Card>
              <Card className="flex flex-col">
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="rounded-full bg-primary p-3">
                    <Bot className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <CardTitle>2. Start the AI Interview</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Engage in a realistic, speech-based conversation with our AI interviewer. It asks relevant questions based on your profile and desired role.
                  </p>
                </CardContent>
              </Card>
              <Card className="flex flex-col">
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="rounded-full bg-primary p-3">
                    <Star className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <CardTitle>3. Get Instant Feedback</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Receive a detailed report on your performance, highlighting your strengths, areas for improvement, and actionable tips.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t bg-background">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <p className="text-sm text-muted-foreground">&copy; 2024 AISpeak. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Terms of Service
            </Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
