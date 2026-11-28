import React from 'react';
import MorphOrb from '../ui/MorphOrb';
import { PROBLEMS_RELEASED } from '../../config/hackathon';

const getAssistantReply = (prompt: string): string => {
  const query = prompt.toLowerCase().trim();

  if (query.includes('problem') || query.includes('track') || query.includes('statement') || query.includes('theme')) {
    return PROBLEMS_RELEASED
      ? 'Explore challenges across Vyugam AI’s official innovation sectors in the Problem Statements section. Teams choose one challenge and submit a focused proposal.'
      : 'Problem statements are being finalized and will be announced soon. Meanwhile, form your four-person team and check the Problem Statements section for updates.';
  }

  if (query.includes('register') || query.includes('sign up') || query.includes('join') || query.includes('participate')) {
    return 'Registration is free. The team leader creates a team of four using their college account, selects a challenge, and submits the proposal. Start with the Register button.';
  }

  if (query.includes('date') || query.includes('schedule') || query.includes('timeline') || query.includes('when') || query.includes('deadline')) {
    return 'The event progresses through team formation, challenge selection, ideation, prototype walkthrough, and the 24-hour finale. See Timeline & Process for the schedule.';
  }

  if (query.includes('team') || query.includes('eligibility') || query.includes('size') || query.includes('member')) {
    return 'Teams have exactly four members and are open to Sri Eshwar College students across departments and years. Interdisciplinary teams are encouraged; each student may join one team.';
  }

  if (query.includes('prize') || query.includes('award') || query.includes('reward') || query.includes('cash')) {
    return 'Vyugam AI offers a prize pool of ₹1,00,000+ and opportunities for recognition and incubation. Explore the event details for the latest award information.';
  }

  if (query.includes('college') || query.includes('venue') || query.includes('location') || query.includes('where')) {
    return 'Vyugam AI is hosted by the Department of Artificial Intelligence and Data Science at Sri Eshwar College of Engineering in Coimbatore.';
  }

  if (query.includes('contact') || query.includes('support') || query.includes('help') || query.includes('email')) {
    return 'For help with registration or event details, contact a student coordinator or send a message through the Contact section.';
  }

  if (query.includes('hi') || query.includes('hello') || query.includes('hey')) {
    return 'Hello! I can help with Vyugam AI team rules, registration, problem statements, event dates, prizes, and contact information.';
  }

  return 'I can help with Vyugam AI registration, eligibility, problem statements, event dates, prizes, and venue details. Try asking about one of these topics.';
};

export const ChatBotWidget: React.FC = () => (
  <MorphOrb onSubmit={getAssistantReply} minThinkMs={3200} />
);

export default ChatBotWidget;
