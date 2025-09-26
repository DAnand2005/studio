'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { InterviewData } from '@/lib/actions';
import { getFeedback } from '@/lib/actions';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default function InterviewSession({ interviewData }: { interviewData: InterviewData }) {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1);
  const [transcript, setTranscript] = useState<{ question: string; answer: string }[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);

  const aiAvatar = PlaceHolderImages.find((img) => img.id === 'ai-avatar');

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const currentTranscript = event.results[0][0].transcript;
        setTranscript((prev) => {
          const newTranscript = [...prev];
          newTranscript[currentQuestionIndex].answer = currentTranscript;
          return newTranscript;
        });
        setIsListening(false);
        if (currentQuestionIndex < interviewData.questions.length - 1) {
            setTimeout(() => askNextQuestion(currentQuestionIndex + 1), 500);
        } else {
            endInterview();
        }
      };
      
      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        if (isListening) {
          setIsListening(false);
          // If recognition ends prematurely, move to next question or end
          if (currentQuestionIndex < interviewData.questions.length - 1) {
            askNextQuestion(currentQuestionIndex + 1);
          } else {
            endInterview();
          }
        }
      };

    }
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      speechSynthesis.cancel();
    };
  }, [currentQuestionIndex, interviewData.questions.length]);

  const speak = (text: string, onEnd: () => void) => {
    speechSynthesis.cancel();
    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      setIsSpeaking(false);
      onEnd();
    };
    utterance.onerror = () => {
        setIsSpeaking(false);
        onEnd(); // Still proceed even if speech fails
    }
    speechSynthesis.speak(utterance);
  };
  
  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const askNextQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
    setTranscript(prev => [...prev, { question: interviewData.questions[index], answer: '' }]);
    speak(interviewData.questions[index], () => {
      startListening();
    });
  };

  const startInterview = () => {
    askNextQuestion(0);
  };

  const endInterview = async () => {
    setIsProcessing(true);
    setIsListening(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    speechSynthesis.cancel();

    const result = await getFeedback(transcript, interviewData.jobDescription, interviewData.analysis.experience);
    if(result.success && result.data){
        router.push(`/dashboard/interview/results?data=${result.data}`);
    } else {
        alert("There was an error generating your feedback. Please try again.");
        setIsProcessing(false);
    }
  };

  const currentQuestion = interviewData.questions[currentQuestionIndex];
  const currentAnswer = transcript[currentQuestionIndex]?.answer;

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-4xl text-center">
        {currentQuestionIndex === -1 ? (
          <>
            <h1 className="text-3xl font-bold">Ready for your interview?</h1>
            <p className="mt-4 text-muted-foreground">Click the button below to start when you're ready.</p>
            <Button size="lg" className="mt-8" onClick={startInterview}>
              Start Interview
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-8">
            <div className="relative">
              {aiAvatar && (
                <Image
                  src={aiAvatar.imageUrl}
                  alt={aiAvatar.description}
                  width={200}
                  height={200}
                  data-ai-hint={aiAvatar.imageHint}
                  className={`rounded-full shadow-lg transition-all duration-300 ${isSpeaking ? 'ring-4 ring-accent ring-offset-4 ring-offset-background' : ''}`}
                />
              )}
            </div>

            <p className="text-2xl font-semibold">{currentQuestion}</p>
            
            <div className="flex items-center justify-center gap-4">
              {isListening ? (
                <>
                  <Mic className="h-8 w-8 text-accent animate-pulse" />
                  <span className="text-muted-foreground">Listening...</span>
                </>
              ) : (
                 <MicOff className="h-8 w-8 text-muted-foreground" />
              )}
            </div>

            <div className="mt-4 min-h-[50px] w-full max-w-2xl rounded-lg border bg-muted p-4 text-left">
              <p className="italic text-muted-foreground">
                {currentAnswer || (isListening ? '...' : 'Your answer will appear here.')}
              </p>
            </div>
            
            <Button variant="destructive" onClick={endInterview} disabled={isProcessing} className="mt-8">
              {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              End Interview & Get Feedback
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
