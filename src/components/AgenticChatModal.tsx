import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/Button';
import { Send, X, Bot, User, Sparkles } from 'lucide-react';
import { AiSuggestion } from '../types';

interface ChatMessage {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: Date;
}

interface AgenticChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuggestionGenerated: (suggestion: any) => void; // Using any or specific AiSuggestion type
}

export function AgenticChatModal({ isOpen, onClose, onSuggestionGenerated }: AgenticChatModalProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'init',
            role: 'ai',
            content: "Hello! I'm your Agentic Assistant. I can help you add items to the Balance Sheet. For example, tell me: \"Add 'Consulting Fees' to 'Professional Services' with value 5000\".",
            timestamp: new Date()
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) scrollToBottom();
    }, [messages, isOpen]);

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const userMsg: ChatMessage = {
            id: `u-${Date.now()}`,
            role: 'user',
            content: inputValue,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsProcessing(true);

        // Simulate AI Processing
        setTimeout(() => {
            let responseContent = "I couldn't quite catch that. Could you try asking to add an item to a specific account?";
            const lowerInput = userMsg.content.toLowerCase();

            // Simple regex/keyword parsing simulation
            // Pattern: "Add [Item] to [Account] value [Value]"
            const addPattern = /add ['"]?([^'"]+)['"]? to ['"]?([^'"]+)['"]?.*value\s*(\d+)/i;
            const match = userMsg.content.match(addPattern);
            
            // Fallback: check for keywords if exact phrase matches fail
            // Very basic logic for demo
            
            if (match) {
                const sourceLine = match[1];
                const targetAccount = match[2];
                const val = parseInt(match[3], 10);
                const quarters = [val/4, val/4, val/4, val/4]; // Spread evenly for now

                const newSuggestion = {
                    id: `ai-${Date.now()}`,
                    sourceLine: sourceLine,
                    targetAccount: targetAccount,
                    confidence: 98,
                    periodValues: quarters,
                    notes: []
                };

                onSuggestionGenerated(newSuggestion);
                responseContent = `Done! I've created a suggestion to map "**${sourceLine}**" to "**${targetAccount}**" with a total value of **${val}**. Please review it in the suggestion panel.`;
            } else if (lowerInput.includes('add') && lowerInput.includes('value')) {
                 // Fuzzy match attempt
                 responseContent = "I see you want to add an item. Please specify the Source Item Name and the Target Account clearly.";
            }

            const aiMsg: ChatMessage = {
                id: `ai-${Date.now()}`,
                role: 'ai',
                content: responseContent,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, aiMsg]);
            setIsProcessing(false);
        }, 1500);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col h-[600px] border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="bg-indigo-600 p-4 flex items-center justify-between text-white shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-white/10 rounded-lg">
                            <Sparkles className="h-5 w-5 text-indigo-100" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-sm">Agentic Assistant</h3>
                            <p className="text-[10px] text-indigo-200">Powered by Gemini</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-white/20 rounded transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-4">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-600'}`}>
                                {msg.role === 'ai' ? <Bot className="h-5 w-5" /> : <User className="h-5 w-5" />}
                            </div>
                            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                                msg.role === 'user' 
                                    ? 'bg-indigo-600 text-white rounded-tr-sm' 
                                    : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm'
                            }`}>
                                <div dangerouslySetInnerHTML={{ __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }} />
                                <span className={`text-[10px] block mt-1 ${msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    ))}
                    {isProcessing && (
                        <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                                <Bot className="h-5 w-5" />
                            </div>
                            <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-100 shadow-sm flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-slate-100 shrink-0">
                    <div className="flex gap-2">
                        <textarea
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage();
                                }
                            }}
                            placeholder="Ask me to add an item..."
                            className="flex-1 resize-none h-12 py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                        />
                        <Button 
                            onClick={handleSendMessage} 
                            disabled={!inputValue.trim() || isProcessing}
                            className={`px-4 h-12 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all ${(!inputValue.trim() || isProcessing) ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <Send className="h-5 w-5" />
                        </Button>
                    </div>
                    <div className="text-center mt-2">
                        <p className="text-[10px] text-slate-400">
                            Try: "Add 'Server Costs' to 'IT Expenses' value 1200"
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
