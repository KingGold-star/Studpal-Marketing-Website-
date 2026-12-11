import React, { useState } from 'react';
import { Plus, Minus, ArrowRight } from 'lucide-react';
import {
  DOWNLOAD_CONFIG,
  PAGE_SEO_REGISTRY,
  resolvePrimaryDownloadAction,
} from '../config/site';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { usePageSeo } from '../utils/seo';

export interface FAQProps {
  onOpenGetApp: (source: string) => void;
}

interface FaqItem {
  id: string;
  category: 'General' | 'Study Planning' | 'Mylo AI' | 'Practice & Recall';
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-studpal',
    category: 'General',
    question: 'What is StudPal?',
    answer:
      'StudPal is an AI-powered study-planning and learning companion mobile application designed to help students organise their syllabus, manage study schedules, understand difficult topics with Mylo, and reinforce knowledge through quizzes and flashcards.',
  },
  {
    id: 'who-is-mylo',
    category: 'Mylo AI',
    question: 'Who is Mylo and how does Mylo help me study?',
    answer:
      'Mylo is StudPal’s official AI study companion. Inside the app, you can ask Mylo questions via text or voice, use quick prompts like "Explain a topic" or "Help me study", and receive clear, student-friendly explanations tailored to your subjects.',
  },
  {
    id: 'how-does-scheduling-work',
    category: 'Study Planning',
    question: 'How does StudPal organise my study schedule and timetable?',
    answer:
      'StudPal provides both Calendar and Timetable views. You can filter your schedule by All, Exam, Deadline, or Session, and organise focused study blocks—such as Pomodoro revision and quiz sessions—for specific subjects and dates.',
  },
  {
    id: 'how-do-quizzes-and-flashcards-connect',
    category: 'Practice & Recall',
    question: 'How do interactive quizzes work with flashcards and spaced repetition?',
    answer:
      'StudPal’s practice quizzes reinforce concepts you have studied on flashcards. When you check an answer in a quiz, StudPal provides immediate feedback, a clear explanation of the underlying rule, and notes when you have mastered a concept you previously struggled with.',
  },
  {
    id: 'how-is-progress-tracked',
    category: 'Study Planning',
    question: 'What study progress metrics can I track in StudPal?',
    answer:
      'Your StudPal dashboard displays your Total Progress completion ring, your daily completed focus sessions (for example, 0 of 5 sessions today), your Total XP and milestone standing, and individual completion status for each session in Today’s Study Plan.',
  },
];

export function FAQ({ onOpenGetApp }: FAQProps) {
  usePageSeo('faq');
  const metadata = PAGE_SEO_REGISTRY.faq;
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const handlePrimaryAction = (source: string) => {
    const action = resolvePrimaryDownloadAction(DOWNLOAD_CONFIG.googlePlayUrl);
    if (action.mode === 'external-link' && action.href) {
      window.location.assign(action.href);
      return;
    }
    onOpenGetApp(source);
  };

  return (
    <main className="bg-[#FFFFFF]">
      {/* CLEAN TYPOGRAPHIC DIVIDER ACCORDION LAYOUT (No boxy cards) */}
      <Section tone="white" spacing="default">
        <Container size="narrow" className="space-y-12">
          {/* Header */}
          <div className="space-y-4 border-b border-[#E8ECF4] pb-8">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#2D62FF]">
              {metadata.eyebrow}
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0B0B0F]">
              {metadata.pageTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed">
              {metadata.summary}
            </p>
          </div>

          {/* Clean Border-Divided Q&A List */}
          <div className="divide-y divide-[#E8ECF4] border-b border-[#E8ECF4]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="py-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="w-full flex items-start justify-between gap-6 text-left cursor-pointer group"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-[#2D62FF]">
                        {item.category}
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-[#0B0B0F] group-hover:text-[#2D62FF] transition-colors">
                        {item.question}
                      </h2>
                    </div>
                    <span className="mt-1 text-[#2D62FF] shrink-0">
                      {isOpen ? (
                        <Minus className="w-5 h-5" />
                      ) : (
                        <Plus className="w-5 h-5" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="pt-4 pr-8">
                      <p className="text-base text-[#6B7280] leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Inline Help Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <p className="text-base font-bold text-[#0B0B0F]">
                Ready to start studying with Mylo?
              </p>
              <p className="text-sm text-[#6B7280]">
                Get the StudPal mobile app to organise your syllabus and daily study plan.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => handlePrimaryAction('faq_bottom_cta')}
            >
              Get StudPal
            </Button>
          </div>
        </Container>
      </Section>
    </main>
  );
}

export default FAQ;
