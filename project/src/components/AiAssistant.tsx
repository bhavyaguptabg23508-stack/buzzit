"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Brain, Sparkles } from 'lucide-react';
import { aiFinancialAssistant } from '@/ai/flows/ai-financial-assistant';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { cn } from '@/lib/utils';

interface Message {
  text: string;
  isUser: boolean;
}

export const AiAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { text: "👋 Hi! I'm Buzzit AI. Ask me anything about micro-investing!", isUser: false }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    
    setMessages(prev => [...prev, { text, isUser: true }]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await aiFinancialAssistant({ question: text });
      setMessages(prev => [...prev, { text: response.answer, isUser: false }]);
    } catch (error) {
      setMessages(prev => [...prev, { text: "Connection error. Please try again.", isUser: false }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-24 right-4 z-50 w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl bg-white",
          isOpen && "rotate-90 scale-0 opacity-0"
        )}
      >
        <Bot className="text-black w-8 h-8" />
      </button>

      {isOpen && (
        <div className="fixed bottom-20 right-4 z-[101] w-[340px] h-[500px] flex flex-col glass-card border-white/10 rounded-[2.5rem] overflow-hidden animate-in slide-in-from-bottom-5 duration-500">
          <div className="bg-white p-5 flex justify-between items-center text-black">
            <h4 className="flex items-center gap-2 font-black text-xs uppercase tracking-[0.3em]">
              <Brain className="w-4 h-4" /> BUZZIT AI
            </h4>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-black hover:bg-black/10 rounded-full" onClick={() => setIsOpen(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-5" ref={scrollRef}>
            <div className="space-y-5">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.isUser ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[85%] p-4 rounded-3xl text-xs leading-relaxed font-bold uppercase tracking-tight",
                    m.isUser ? "bg-white text-black rounded-tr-none shadow-lg" : "bg-white/5 text-white/80 rounded-tl-none border border-white/10"
                  )}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 p-4 rounded-3xl rounded-tl-none animate-pulse border border-white/10">
                    <Sparkles className="w-3 h-3 text-white" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-white/5 bg-black/40 backdrop-blur-md">
            <div className="flex gap-3">
              <Input
                placeholder="TYPE A MESSAGE..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
                className="bg-black/60 border-white/10 text-[10px] font-black uppercase rounded-full h-12 text-white placeholder:text-muted-foreground/40 px-6"
              />
              <Button size="icon" className="rounded-full h-12 w-12 bg-white text-black hover:bg-gray-200" onClick={() => handleSend(input)}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};