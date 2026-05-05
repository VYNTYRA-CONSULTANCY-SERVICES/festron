
'use client';

import { userChatbot } from '@/ai/flows/user-chatbot-flow';
import Chatbot from '@/components/Chatbot';
import { events as initialEvents, type Event } from '@/lib/data';
import { useEffect, useState } from 'react';

const mergeEvents = (initial: Event[], stored: Event[]): Event[] => {
  const eventMap = new Map<string, Event>();
  initial.forEach(event => eventMap.set(event.id, event));
  stored.forEach(event => eventMap.set(event.id, event));
  return Array.from(eventMap.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

export default function ChatbotPage() {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    const storedEventsString = localStorage.getItem('events');
    const storedEvents: Event[] = storedEventsString
      ? JSON.parse(storedEventsString)
      : [];
    const allEvents = mergeEvents(initialEvents, storedEvents);
    setEvents(allEvents);
  }, []);

  async function handleSendMessage(message: string) {
    const result = await userChatbot({ message, events });
    return result.reply;
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
      <Chatbot
        onSendMessage={handleSendMessage}
        title="Festron AI Assistant"
        description="Ask me anything about the events on campus!"
      />
    </div>
  );
}
