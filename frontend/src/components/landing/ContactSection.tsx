import React, { useState } from 'react';
import { Send, CheckCircle, MessageSquare } from '@/components/ui/google-material-icons';
import { apiClient } from '../../api/client';
import { ScrollReveal } from '../common/ScrollReveal';

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [responseMsg, setResponseMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSending(true);
      setResponseMsg(null);
      const res = await apiClient.post('/public/contact', { name, email, subject, message });
      if (res.data.success) {
        setResponseMsg({ type: 'success', text: res.data.message || 'Thank you! Your message has been sent successfully.' });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        setResponseMsg({ type: 'error', text: res.data.error || 'Failed to send message.' });
      }
    } catch (err: any) {
      setResponseMsg({ type: 'error', text: err.response?.data?.error || 'Error sending message. Please try again.' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-gradient-to-b from-purple-100/50 via-purple-50/55 to-purple-100/60 backdrop-blur-[2px] border-t border-purple-300/70 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <ScrollReveal direction="up" distance={20} duration={650} className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-none bg-purple-100/70 border border-purple-200 text-[#2e1065] text-xs font-bold tracking-wide uppercase">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>CENTRAL HELPDESK</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-serif">
            Contact <span className="text-[#2e1065]">Organizing Committee</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Have questions regarding team formation, problem statements, or finale accommodation? Reach out to our team.
          </p>
        </ScrollReveal>

        <div className="max-w-3xl mx-auto">
          
          {/* Contact Form */}
          <ScrollReveal direction="up" delay={80} distance={24} duration={700} className="w-full">
          <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur-sm p-5 sm:p-8 rounded-none border border-purple-200/80 space-y-4 shadow-xs w-full">
            <h3 className="text-xl font-bold text-slate-900 mb-2 font-serif">Send Us a Message</h3>

            {responseMsg && (
              <div className={`p-4 rounded-none flex items-center gap-3 text-xs font-semibold border ${
                responseMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}>
                {responseMsg.type === 'success' && <CheckCircle className="w-4 h-4 shrink-0" />}
                <span>{responseMsg.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arjun Vikram"
                  className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#2e1065] focus:ring-1 focus:ring-[#2e1065]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address (@sece.ac.in) *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="arjun@sece.ac.in"
                  className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#2e1065] focus:ring-1 focus:ring-[#2e1065]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Query regarding problem statement selection"
                className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#2e1065] focus:ring-1 focus:ring-[#2e1065]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Message *</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your query or helpdesk question in detail..."
                className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#2e1065] focus:ring-1 focus:ring-[#2e1065]"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full py-3 rounded-none bg-[#2e1065] hover:bg-[#3b0764] text-white font-bold text-xs shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4 text-white" />
              <span>{isSending ? 'Sending...' : 'Submit Helpdesk Query'}</span>
            </button>
          </form>
          </ScrollReveal>

        </div>

      </div>
    </section>
  );
};
