"use client";

import { useEffect, useState } from 'react';
import { BuzzitApp } from '@/components/BuzzitApp';
import { AiAssistant } from '@/components/AiAssistant';

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-svh bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-svh p-0 md:p-4 bg-background">
      <div className="relative w-full max-w-[390px]">
        <BuzzitApp />
        <AiAssistant />
      </div>
    </div>
  );
}
