'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Message, Match } from '@/lib/types';

export default function MessagesPage() {
  const { isAuthenticated, user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const matchId = parseInt(params.id as string);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMessages();
      // Poll for new messages
      const interval = setInterval(fetchMessages, 2000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, matchId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const [messagesRes, matchesRes] = await Promise.all([
        api.get(`/api/messages/match/${matchId}`),
        api.get('/api/matches/matches'),
      ]);
      
      setMessages(messagesRes.data);
      
      // Find the current match
      const currentMatch = matchesRes.data.find((m: Match) => m.id === matchId);
      setMatch(currentMatch);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const response = await api.post('/api/messages/', {
        match_id: matchId,
        content: newMessage,
      });
      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const getMatchPartner = () => {
    if (!user || !match) return null;
    return match.user1_id === user.id ? match.user2 : match.user1;
  };

  if (!isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center">Please login</div>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading messages...</div>
      </div>
    );
  }

  const partner = getMatchPartner();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-red-500 text-white shadow-lg p-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button
            onClick={() => router.push('/matches')}
            className="text-white/90 hover:text-white font-semibold"
          >
            ← Back
          </button>
          {partner && (
            <>
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center border-2 border-white">
                {partner.picture ? (
                  <img
                    src={partner.picture}
                    alt={partner.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <span className="text-white font-bold">{partner.name[0]}</span>
                )}
              </div>
              <div>
                <h2 className="font-bold text-lg">{partner.name}</h2>
                <p className="text-sm text-pink-100">🚩 {partner.red_flag}</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((message) => {
            const isOwn = message.sender_id === user?.id;
            return (
              <div
                key={message.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-lg ${
                    isOwn
                      ? 'bg-gradient-to-r from-pink-500 to-red-500 text-white'
                      : 'bg-white text-gray-900 border-2 border-pink-200'
                  }`}
                >
                  <p>{message.content}</p>
                  <p className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
                    {new Date(message.created_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t-2 border-pink-200 p-4 shadow-lg">
        <form onSubmit={sendMessage} className="max-w-4xl mx-auto flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message... 💕"
            className="flex-1 px-4 py-3 border-2 border-pink-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          />
          <button
            type="submit"
            className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-6 py-3 rounded-xl hover:from-pink-600 hover:to-red-600 font-semibold shadow-lg transition-all transform hover:scale-105"
          >
            💕 Send
          </button>
        </form>
      </div>
    </div>
  );
}
