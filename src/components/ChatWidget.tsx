import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, X, Send, Loader2, ExternalLink, RotateCcw } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface ChatWidgetProps {
  isOpen: boolean;
  onToggle: (nextOpen: boolean) => void;
}

const WELCOME_MESSAGE = 'Hello! Welcome to Little Angels. How can we help you today?';

const QUICK_REPLIES: Array<{ label: string; prompt: string }> = [
  {
    label: 'Adoption Process',
    prompt: 'Can you explain the general child adoption process step by step?',
  },
  {
    label: 'Registration Details',
    prompt: 'How does prospective parent registration work on Little Angels vs CARA?',
  },
  {
    label: 'Required Documents',
    prompt: 'What general documents are required to apply for child adoption?',
  },
  {
    label: 'Eligibility Information',
    prompt: 'Who is generally eligible to adopt a child, and what are the basic criteria?',
  },
  {
    label: 'Frequently Asked Questions',
    prompt: 'What are the most common questions prospective parents ask before starting adoption?',
  },
  {
    label: 'Contact Us',
    prompt: 'How can I contact Little Angels or reach an authorized adoption agency?',
  },
];

function renderFormattedText(text: string) {
  // Normalize markdown links [label](https://cara.wcd.gov.in) to plain URL text first, then format bold/URLs safely
  const cleaned = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$2');
  const tokens = cleaned.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+|\bcara\.wcd\.gov\.in\b)/gi);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (/^(https?:\/\/)?cara\.wcd\.gov\.in\/?$/i.test(token)) {
      return (
        <a
          key={idx}
          href="https://cara.wcd.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-[#1E4E79] hover:text-[#163b5c]"
        >
          {token}
        </a>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

export function ChatWidget({ isOpen, onToggle }: ChatWidgetProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: WELCOME_MESSAGE,
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  const resetChat = () => {
    if (loading) return;
    setMessages([{ id: 'welcome', role: 'model', text: WELCOME_MESSAGE }]);
    setInput('');
  };

  const sendMessage = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historySnapshot = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'model',
            text:
              data.error ||
              'I am unable to respond right now. Please visit our Contact Us section or official CARA website (cara.wcd.gov.in) for assistance.',
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: data.reply!,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `neterr-${Date.now()}`,
          role: 'model',
          text: 'Connection issue detected. Please check your internet connection or use the Contact Us form below.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <section
          aria-label="Little Angels Care Guide Chat"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[560px] bg-white rounded-2xl border border-slate-200 shadow-xl flex flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div className="bg-[#EAF4FB] border-b border-[#D6ebf9] px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Little Angels Care Guide
              </h2>
              <p className="text-xs text-slate-600">
                AI Adoption Assistant · CARA Guidance
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                disabled={loading}
                aria-label="Start new conversation"
                title="New conversation"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-white/70 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Close chat window"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-white/70 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FCFDFE] min-h-[240px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#1E4E79] text-white rounded-br-sm'
                      : 'bg-[#F2EFFA] text-slate-800 border border-[#E4DCF6] rounded-bl-sm'
                  }`}
                >
                  {msg.role === 'model' ? renderFormattedText(msg.text) : msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#F2EFFA] border border-[#E4DCF6] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#52437D]" aria-hidden="true" />
                  Preparing a helpful answer...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          <div className="px-3.5 py-2.5 bg-white border-t border-slate-100">
            <p className="text-[11px] font-medium text-slate-500 mb-2">Quick topics:</p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(item.prompt)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#EAF4FB]/80 hover:bg-[#D6ebf9] border border-[#D6ebf9] text-xs font-medium text-[#1E4E79] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask any question about adoption..."
              aria-label="Type your adoption question"
              maxLength={800}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-10 h-10 rounded-lg bg-[#1E4E79] text-white flex items-center justify-center hover:bg-[#163b5c] disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Official CARA Reminder Footer */}
          <div className="px-3.5 py-2 bg-[#FDF2EA]/80 border-t border-[#FAE2D2] flex items-center justify-between text-[11px] text-slate-600">
            <span>Guidance only · Not legal advice</span>
            <a
              href="https://cara.wcd.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#1E4E79] hover:underline"
            >
              CARA Official
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close Little Angels guidance chat' : 'Open Little Angels guidance chat'}
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#1E4E79] text-white shadow-lg hover:bg-[#163b5c] transition-colors min-h-[48px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4E79]"
      >
        {isOpen ? (
          <X className="w-5 h-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        )}
        <span className="text-sm font-medium whitespace-nowrap">
          {isOpen ? 'Close Chat' : 'Chat With Us'}
        </span>
      </button>
    </div>
  );
}
