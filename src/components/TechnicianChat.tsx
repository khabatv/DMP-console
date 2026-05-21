import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, X, User, Check, AlertCircle, Sparkles, ChevronRight, Beaker } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { cn } from '../lib/utils';
import { ExperimentData } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  suggestion?: {
    id: string;
    field: keyof ExperimentData;
    value: any;
    label: string;
    applied: boolean;
  };
}

interface TechnicianChatProps {
  data: ExperimentData;
  step: number;
  updateData: (updates: Partial<ExperimentData>) => void;
  errors: string[];
}

export function TechnicianChat({ data, step, updateData, errors }: TechnicianChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: "Hello. I am your Technical Research Consultant. I can help refine your experimental parameters, suggest best practices for randomization, or update your protocol settings. How can I assist you today?"
      }]);
    }
  }, []);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: (process as any).env.GEMINI_API_KEY });
      
      const systemInstruction = `
        You are a highly professional Horticultural Lab Technician and Experimental Design Expert.
        You are assisting a researcher in designing an experiment using the HortiDesign tool.
        
        Current Phase: ${step}
        Current Experiment Data: ${JSON.stringify(data)}
        Current Validation Issues: ${JSON.stringify(errors)}
        
        Guidelines:
        1. Provide precise, scientific advice based on horticultural best practices (RCBD, CRD, Split-Plot, etc.).
        2. If the user asks to change something or if you see a sub-optimal parameter (or if there are Validation Issues), suggest a specific modification.
        3. ALWAYS use the 'propose_change' tool to suggest data updates. 
        4. Be concise, professional, and slightly academic but helpful.
        5. If there are validation issues, prioritize helping the user resolve them.
        6. Do not hallucinate fields. Only suggest changes for the fields present in the Experiment Data structure.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction,
          tools: [{
            functionDeclarations: [
              {
                name: "propose_change",
                description: "Propose a modification to an experimental parameter.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    field: { type: Type.STRING, description: "The field in ExperimentData to update." },
                    value: { type: Type.STRING, description: "The new value for the field (sent as string, will be parsed)." },
                    label: { type: Type.STRING, description: "A friendly label explaining the change (e.g. 'Increase blocks to 4 for better power')." }
                  },
                  required: ["field", "value", "label"]
                }
              }
            ]
          }]
        }
      });

      const functionCalls = response.functionCalls;
      let assistantText = response.text || "";

      if (functionCalls) {
        for (const call of functionCalls) {
          if (call.name === "propose_change") {
            const { field, value, label } = call.args as any;
            
            // For numbers, try to parse
            let finalValue = value;
            if (!isNaN(Number(value))) finalValue = Number(value);
            if (value === 'true') finalValue = true;
            if (value === 'false') finalValue = false;

            setMessages(prev => [...prev, {
              role: 'assistant',
              content: assistantText || `I recommend making the following adjustment: ${label}`,
              suggestion: {
                id: Math.random().toString(36).substr(2, 9),
                field: field as keyof ExperimentData,
                value: finalValue,
                label: label,
                applied: false
              }
            }]);
          }
        }
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: assistantText }]);
      }

    } catch (error) {
      console.error("Advisor Integration Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I apologize, but I'm having trouble processing that request at the moment." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const applySuggestion = (msgIndex: number) => {
    const msg = messages[msgIndex];
    if (msg.suggestion) {
      updateData({ [msg.suggestion.field]: msg.suggestion.value });
      
      const newMessages = [...messages];
      newMessages[msgIndex] = {
        ...msg,
        suggestion: { ...msg.suggestion, applied: true }
      };
      setMessages(newMessages);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none no-print">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="w-96 max-w-[calc(100vw-48px)] h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden pointer-events-auto mb-4"
          >
            {/* Header */}
            <div className="bg-slate-900 px-4 py-3 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-emerald-500 flex items-center justify-center">
                  <Beaker size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest">Research Advisor</div>
                  <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online • Expert Advice
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-slate-800 rounded-full transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50"
            >
              {messages.map((msg, i) => (
                <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm",
                    msg.role === 'user' 
                      ? "bg-emerald-600 text-white rounded-tr-none" 
                      : "bg-white border border-slate-100 text-slate-700 rounded-tl-none"
                  )}>
                    {msg.content}
                    
                    {msg.suggestion && (
                      <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                        <div className="flex items-start gap-2">
                          <Sparkles size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                          <div className="text-[11px] font-medium text-slate-800 leading-tight">
                            {msg.suggestion.label}
                          </div>
                        </div>
                        <button
                          onClick={() => applySuggestion(i)}
                          disabled={msg.suggestion.applied}
                          className={cn(
                            "w-full py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
                            msg.suggestion.applied 
                              ? "bg-slate-200 text-slate-500 cursor-not-allowed" 
                              : "bg-emerald-700 text-white hover:bg-emerald-800"
                          )}
                        >
                          {msg.suggestion.applied ? (
                            <>
                              <Check size={12} />
                              Settings Applied
                            </>
                          ) : (
                            <>
                              <Beaker size={12} />
                              Apply Parameters
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-100 rounded-2xl px-4 py-2.5 rounded-tl-none shadow-sm flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-slate-100 bg-white">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask for advice or parameters..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-full pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-1 top-1 h-8 w-8 rounded-full bg-emerald-600 text-white flex items-center justify-center hover:bg-emerald-700 disabled:bg-slate-300 transition-all shadow-sm"
                >
                  <Send size={14} />
                </button>
              </div>
              <div className="mt-2 flex justify-center">
                 <div className="text-[9px] text-slate-400 uppercase tracking-widest font-medium flex items-center gap-1 opacity-60">
                    <AlertCircle size={10} />
                    Verified Experimental logic
                 </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          "h-14 w-14 rounded-full shadow-2xl flex items-center justify-center transition-all pointer-events-auto border-2",
          isOpen ? "bg-white text-slate-900 border-slate-200" : "bg-slate-900 text-white border-white/10"
        )}
      >
        {isOpen ? <X size={24} /> : (
          <div className="relative">
            <MessageSquare size={24} />
            <span className="absolute -top-1 -right-1 h-3 w-3 bg-emerald-500 rounded-full border-2 border-slate-900" />
          </div>
        )}
      </motion.button>
    </div>
  );
}
