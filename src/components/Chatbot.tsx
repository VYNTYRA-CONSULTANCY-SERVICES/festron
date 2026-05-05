'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Send, Bot, User, Loader } from 'lucide-react';
import { cn } from '@/lib/utils';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
};

type ChatbotProps = {
  onSendMessage: (message: string) => Promise<string>;
  title?: string;
  description?: string;
};

export default function Chatbot({
  onSendMessage,
  title = 'Chatbot',
  description,
}: ChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleSend = () => {
    if (input.trim() === '') return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    startTransition(async () => {
      const botResponse = await onSendMessage(input);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: 'bot',
      };
      setMessages((prev) => [...prev, botMessage]);
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
        setTimeout(() => {
            const scrollViewport = scrollAreaRef.current?.querySelector('div');
            if (scrollViewport) {
              scrollViewport.scrollTop = scrollViewport.scrollHeight;
            }
        }, 100);
    }
  }, [messages]);

  return (
    <Card className="flex flex-col h-full bg-card/40 backdrop-blur-xl border border-white/10 shadow-[0_0_40px_-15px_rgba(255,215,0,0.1)] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
      <CardHeader className="border-b border-white/10 bg-black/20 pb-4">
        <div className="flex items-center gap-4 relative z-10">
            <Avatar className="h-12 w-12 border border-primary/50 shadow-[0_0_15px_-3px_hsl(var(--primary))] bg-background">
                <AvatarFallback className="bg-transparent"><Bot className="text-primary h-6 w-6" /></AvatarFallback>
            </Avatar>
            <div>
                <CardTitle className="text-2xl font-headline text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">{title}</CardTitle>
                {description && <CardDescription className="text-muted-foreground/80">{description}</CardDescription>}
            </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col gap-4 overflow-hidden p-0 relative z-10">
        <ScrollArea className="flex-grow p-6" ref={scrollAreaRef}>
          <div className="space-y-6 pr-4">
            {messages.length === 0 && !isPending && (
              <div className="text-center text-muted-foreground/60 mt-20 flex flex-col items-center">
                <Bot className="h-12 w-12 mb-4 opacity-50" />
                <p>Hello! I am Festron AI. How can I help you today?</p>
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-end gap-3',
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.sender === 'bot' && (
                  <Avatar className="h-8 w-8 border border-white/10 shadow-sm shrink-0 mb-1">
                    <AvatarFallback className="bg-black/50"><Bot className="h-5 w-5 text-primary"/></AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'p-4 rounded-2xl max-w-[80%]',
                    message.sender === 'user'
                      ? 'bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-[0_0_15px_-5px_hsl(var(--primary))] rounded-br-sm'
                      : 'bg-black/40 border border-white/10 text-foreground backdrop-blur-md rounded-bl-sm'
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.text}</p>
                </div>
                 {message.sender === 'user' && (
                  <Avatar className="h-8 w-8 border border-white/10 shrink-0 mb-1">
                    <AvatarFallback className="bg-black/50"><User className="h-5 w-5 text-accent"/></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
             {isPending && (
              <div className="flex items-end gap-3 justify-start">
                <Avatar className="h-8 w-8 border border-white/10 shrink-0 mb-1">
                  <AvatarFallback className="bg-black/50"><Bot className="h-5 w-5 text-primary"/></AvatarFallback>
                </Avatar>
                <div className="p-4 rounded-2xl rounded-bl-sm bg-black/40 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <Loader className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">Festron AI is thinking...</span>
                    </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="flex items-center gap-3 p-4 bg-black/30 border-t border-white/10 backdrop-blur-md">
          <Input
            className="flex-grow h-12 bg-black/40 border-white/10 focus-visible:ring-primary/50 text-base rounded-xl px-4"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question..."
            disabled={isPending}
          />
          <Button 
            className="h-12 w-12 rounded-xl shadow-[0_0_15px_-3px_hsl(var(--primary))] transition-transform hover:scale-105" 
            onClick={handleSend} 
            disabled={isPending || input.trim() === ''}
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
