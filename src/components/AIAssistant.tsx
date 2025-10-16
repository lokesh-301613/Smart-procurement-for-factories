import React, { useState, useRef, useEffect } from 'react';
import { Material } from '../lib/supabase';
import { X, Send, Bot, User } from 'lucide-react';

interface AIAssistantProps {
  materials: Material[];
  filters: {
    priceMin: string;
    priceMax: string;
    location: string;
    quality: string;
  };
  onClose: () => void;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ materials, filters, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your Smart Procurement AI Assistant. I can help you find the best materials based on your requirements. You can ask me about:\n\n• Material recommendations\n• Price comparisons\n• Quality assessments\n• Location-based suggestions\n• Category-specific advice\n\nWhat would you like to know?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const generateResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('cheap') || lowerMessage.includes('affordable') || lowerMessage.includes('budget')) {
      const sortedByPrice = [...materials].sort((a, b) => a.current_price - b.current_price);
      const top5 = sortedByPrice.slice(0, 5);
      return `Based on current prices, here are the most affordable materials:\n\n${top5.map((m, i) =>
        `${i + 1}. ${m.name} - ₹${m.current_price.toFixed(2)}/${m.unit}\n   Location: ${m.location}, Quality: ${m.quality}`
      ).join('\n\n')}\n\nWould you like more details about any of these?`;
    }

    if (lowerMessage.includes('metal') || lowerMessage.includes('steel') || lowerMessage.includes('iron')) {
      const metals = materials.filter(m => m.category === 'Metals');
      return `I found ${metals.length} metal materials available:\n\n${metals.slice(0, 5).map((m, i) =>
        `${i + 1}. ${m.name} - ₹${m.current_price.toFixed(2)}/${m.unit}\n   Use: ${m.common_use}\n   Location: ${m.location}`
      ).join('\n\n')}\n\nMetals are excellent for construction, machinery, and industrial applications. Which specific metal would you like to know more about?`;
    }

    if (lowerMessage.includes('oil') || lowerMessage.includes('lubricant')) {
      const oils = materials.filter(m => m.category === 'Oils');
      return `I found ${oils.length} oil and lubricant options:\n\n${oils.slice(0, 5).map((m, i) =>
        `${i + 1}. ${m.name} - ₹${m.current_price.toFixed(2)}/${m.unit}\n   Use: ${m.common_use}\n   Quality: ${m.quality}`
      ).join('\n\n')}\n\nThese are perfect for machinery maintenance and industrial equipment. Need help choosing the right one?`;
    }

    if (lowerMessage.includes('polymer') || lowerMessage.includes('plastic')) {
      const polymers = materials.filter(m => m.category === 'Polymers');
      return `I found ${polymers.length} polymer materials:\n\n${polymers.slice(0, 5).map((m, i) =>
        `${i + 1}. ${m.name} - ₹${m.current_price.toFixed(2)}/${m.unit}\n   Use: ${m.common_use}\n   Availability: ${m.availability}`
      ).join('\n\n')}\n\nPolymers are versatile for packaging, manufacturing, and construction. What's your specific application?`;
    }

    if (lowerMessage.includes('chemical')) {
      const chemicals = materials.filter(m => m.category === 'Chemicals');
      return `I found ${chemicals.length} chemical materials:\n\n${chemicals.slice(0, 5).map((m, i) =>
        `${i + 1}. ${m.name} - ₹${m.current_price.toFixed(2)}/${m.unit}\n   Use: ${m.common_use}\n   Location: ${m.location}`
      ).join('\n\n')}\n\nThese chemicals are suitable for industrial processes and manufacturing. Let me know if you need safety information or alternatives.`;
    }

    if (lowerMessage.includes('premium') || lowerMessage.includes('high quality') || lowerMessage.includes('best quality')) {
      const premium = materials.filter(m => m.quality === 'Premium');
      return `Here are our premium quality materials:\n\n${premium.slice(0, 5).map((m, i) =>
        `${i + 1}. ${m.name} - ₹${m.current_price.toFixed(2)}/${m.unit}\n   Category: ${m.category}\n   Use: ${m.common_use}`
      ).join('\n\n')}\n\nPremium materials offer superior performance and reliability. Would you like to compare any of these?`;
    }

    if (lowerMessage.includes('mumbai') || lowerMessage.includes('delhi') || lowerMessage.includes('bangalore')) {
      const location = lowerMessage.includes('mumbai') ? 'Mumbai' : lowerMessage.includes('delhi') ? 'Delhi' : 'Bangalore';
      const localMaterials = materials.filter(m => m.location === location);
      return `Materials available in ${location}:\n\n${localMaterials.slice(0, 5).map((m, i) =>
        `${i + 1}. ${m.name} - ₹${m.current_price.toFixed(2)}/${m.unit}\n   Category: ${m.category}\n   Quality: ${m.quality}`
      ).join('\n\n')}\n\nLocal sourcing can reduce shipping costs and delivery time. Need help with bulk ordering?`;
    }

    if (lowerMessage.includes('compare')) {
      const categories = ['Metals', 'Oils', 'Polymers', 'Chemicals'];
      const avgPrices = categories.map(cat => {
        const catMaterials = materials.filter(m => m.category === cat);
        const avg = catMaterials.reduce((sum, m) => sum + m.current_price, 0) / catMaterials.length;
        return { category: cat, avg: avg.toFixed(2) };
      });
      return `Here's a price comparison across categories:\n\n${avgPrices.map(p =>
        `${p.category}: Average ₹${p.avg}`
      ).join('\n')}\n\nThe price varies significantly based on material properties and market demand. Would you like to dive deeper into a specific category?`;
    }

    if (lowerMessage.includes('recommend') || lowerMessage.includes('suggest')) {
      const inStock = materials.filter(m => m.availability === 'In Stock');
      const recommendations = inStock.slice(0, 5);
      return `Based on current availability and market conditions, I recommend:\n\n${recommendations.map((m, i) =>
        `${i + 1}. ${m.name} (${m.category})\n   Price: ₹${m.current_price.toFixed(2)}/${m.unit}\n   Why: ${m.quality} quality, readily available in ${m.location}\n   Use: ${m.common_use}`
      ).join('\n\n')}\n\nThese materials offer good value and immediate availability. Would you like to add any to your cart?`;
    }

    return `I understand you're asking about "${userMessage}". Let me help you find the right materials.\n\nCurrently, we have:\n• ${materials.filter(m => m.category === 'Metals').length} Metals\n• ${materials.filter(m => m.category === 'Oils').length} Oils & Lubricants\n• ${materials.filter(m => m.category === 'Polymers').length} Polymers\n• ${materials.filter(m => m.category === 'Chemicals').length} Chemicals\n\nYou can ask me about:\n- Specific materials or categories\n- Price comparisons\n- Location-based availability\n- Quality recommendations\n- Budget-friendly options\n\nWhat would you like to explore?`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    setTimeout(() => {
      const response = generateResponse(input);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg border border-slate-700 max-w-3xl w-full h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">AI Procurement Assistant</h2>
              <p className="text-sm text-slate-400">Powered by Smart AI</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-lg p-4 ${
                  message.role === 'user'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-700 text-slate-100'
                }`}
              >
                <p className="whitespace-pre-line">{message.content}</p>
              </div>
              {message.role === 'user' && (
                <div className="w-8 h-8 bg-cyan-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-white" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-slate-700 rounded-lg p-4">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="border-t border-slate-700 p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about materials, prices, or recommendations..."
              className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
