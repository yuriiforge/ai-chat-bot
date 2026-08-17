import { useMutation } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Skeleton from 'react-loading-skeleton';
import Markdown from 'react-markdown';

import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

type Message = {
  role: 'user' | 'bot';
  content: string;
};

type ChatFormData = {
  prompt: string;
};

type ChatResponse = {
  message: string;
};

export default function ChatBot() {
  const conversationId = useRef(crypto.randomUUID());
  const [messages, setMessages] = useState<Message[]>([]);
  const { register, handleSubmit, reset, formState } = useForm<ChatFormData>();

  const { mutate, isPending, isError } = useMutation({
    mutationFn: async (prompt: string) => {
      const { data } = await api.post<ChatResponse>('/api/chat', {
        prompt,
        conversationId: conversationId.current,
      });
      return data.message;
    },
    onSuccess: (message) => {
      setMessages((prev) => [...prev, { role: 'bot', content: message }]);
    },
  });

  const onSubmit = handleSubmit(({ prompt }) => {
    setMessages((prev) => [...prev, { role: 'user', content: prompt }]);
    reset();
    mutate(prompt);
  });

  return (
    <div className="flex h-dvh flex-col gap-4 p-4">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {messages.map((message, index) => (
          <div
            key={index}
            className={
              message.role === 'user'
                ? 'self-end rounded-xl bg-primary px-4 py-2 text-primary-foreground'
                : 'self-start rounded-xl bg-secondary px-4 py-2 text-secondary-foreground'
            }
          >
            <div className="text-sm [&_a]:underline [&_li]:list-disc [&_ul]:ml-4">
              <Markdown>{message.content}</Markdown>
            </div>
          </div>
        ))}

        {isPending && (
          <div className="w-64 self-start">
            <Skeleton count={2} />
          </div>
        )}

        {isError && (
          <p className="self-start text-sm text-destructive">
            Something went wrong. Please try again.
          </p>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          {...register('prompt', { required: true, maxLength: 1000 })}
          autoComplete="off"
          placeholder="Ask about WonderWorld…"
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <Button type="submit" size="icon" disabled={!formState.isValid}>
          <Send />
          <span className="sr-only">Send</span>
        </Button>
      </form>
    </div>
  );
}
