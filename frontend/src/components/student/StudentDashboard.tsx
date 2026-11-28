import React, { useEffect, useState } from 'react';
import { Users, FileText, Plus } from '@/components/ui/google-material-icons';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { PencilLoader } from '../ui/loader-1';
import Team2 from '../ui/team-2';
import type { Team } from '../../types';
import { CreateTeamModal } from './CreateTeamModal';
import { IdeaSubmissionForm } from './IdeaSubmissionForm';
import { TeamTicket } from './TeamTicket';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [teamData, setTeamData] = useState<Team | null>(null);
  const [hasTeam, setHasTeam] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<'roster' | 'submission'>('roster');

  const fetchTeam = async () => {
    try {
      setIsLoading(true);
      const res = await apiClient.get('/teams/my-team');
      let resolvedHasTeam = Boolean(res.data?.hasTeam);
      let resolvedTeam: any = res.data?.team || null;

      // Also check localStorage team fallback for the logged-in user
      if (!resolvedTeam && user?.email) {
        const localRaw =
          localStorage.getItem(`vyugam_team_${user.email.toLowerCase()}`) ||
          localStorage.getItem(`vyugam_team_${user.email}`);
        if (localRaw) {
          try {
            resolvedTeam = JSON.parse(localRaw);
            resolvedHasTeam = true;
          } catch {
            // ignore
          }
        }
      }

      // Always merge any locked problem statement from localStorage so PS selection reflects immediately
      const savedPsRaw = localStorage.getItem('vyugam_selected_ps');
      if (resolvedTeam && savedPsRaw) {
        try {
          const savedPs = JSON.parse(savedPsRaw);
          if (savedPs?.id) {
            resolvedTeam = {
              ...resolvedTeam,
              problem_statement_id: savedPs.id,
              problem_title: savedPs.title || resolvedTeam.problem_title || savedPs.id,
              problem_category: savedPs.category || resolvedTeam.problem_category || 'AI & Machine Learning',
            };
          }
        } catch {
          // ignore
        }
      }

      setHasTeam(resolvedHasTeam);
      setTeamData(resolvedTeam);
    } catch (err) {
      console.error('Error fetching team:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, [user?.email]);

  const leaderDisplayName = (() => {
    const leaderMember = teamData?.members?.find((m: any) => 
      m.is_leader || 
      (m.role_in_team && m.role_in_team.toLowerCase().includes('lead')) ||
      (m.role && m.role.toLowerCase().includes('lead'))
    );
    if (leaderMember?.name) {
      return leaderMember.name.replace(/\(.*?\)/g, '').trim();
    }
    if ((teamData as any)?.leader_name) {
      return (teamData as any).leader_name.replace(/\(.*?\)/g, '').trim();
    }
    if (user?.name) {
      return user.name.replace(/\(.*?\)/g, '').trim();
    }
    return 'Leader';
  })();

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <PencilLoader size={160} text="Loading Student Portal Dashboard..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-16 max-w-2xl mx-auto px-4">
        <div className="bg-white p-8 sm:p-10 rounded-none text-center border border-slate-200 space-y-6 shadow-sm">
          <div className="w-16 h-16 bg-purple-50 border border-purple-200 rounded-none flex items-center justify-center mx-auto text-[#2e1065]">
            <Users className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 font-serif">Student Portal Access</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Please sign in with your official Sri Eshwar College of Engineering (@sece.ac.in) student account to form or manage your 4-member hackathon team.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                window.location.hash = '#login';
              }}
              className="w-full sm:w-auto px-6 py-3 bg-[#2e1065] hover:bg-[#3b0764] text-white font-mono text-xs font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer"
            >
              Sign In with SECE Mail
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!hasTeam) {
    return (
      <div className="py-12 max-w-4xl mx-auto px-4">
        <div className="bg-white p-10 rounded-none text-center border border-slate-200 space-y-6 shadow-2xs">
          <div className="w-16 h-16 bg-purple-50 border border-purple-200 rounded-none flex items-center justify-center mx-auto text-[#2e1065]">
            <Users className="w-8 h-8" />
          </div>

          <div className="max-w-lg mx-auto space-y-3">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold text-slate-800 tracking-tight flex items-center justify-center gap-2.5">
              <span>Hello,</span>
              <span className="font-serif italic font-normal tracking-tight vyugam-shimmer-text text-3xl sm:text-4xl">
                {leaderDisplayName}
              </span>
            </h1>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-serif">Register Your Hackathon Team</h2>
            <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
              Form a team of exactly 4 students to select problem statements, collaborate on code repositories, and submit project proposals for Vyugam AI evaluation.
            </p>
          </div>

          <button
            onClick={() => setIsTeamModalOpen(true)}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-none bg-[#2e1065] hover:bg-[#3b0764] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5 text-white" />
            <span>Create Team Now</span>
          </button>

          <CreateTeamModal
            isOpen={isTeamModalOpen}
            onClose={() => setIsTeamModalOpen(false)}
            onSuccess={fetchTeam}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      <TeamTicket
        teamName={teamData?.name || 'Your Team'}
        leaderName={leaderDisplayName}
        department={user?.department || 'Department of AI & DS'}
      />

      {/* Dashboard Navigation */}
      <nav
        aria-label="Team dashboard navigation"
        className="flex w-fit max-w-full flex-wrap items-center gap-2 rounded-full border border-purple-100 bg-white/80 p-1.5 shadow-sm"
      >
        <button
          type="button"
          onClick={() => setActiveSubTab('roster')}
          aria-current={activeSubTab === 'roster' ? 'page' : undefined}
          className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 sm:px-5 sm:text-base ${
            activeSubTab === 'roster'
              ? 'bg-[#2e1065] text-white shadow-md'
              : 'text-slate-600 hover:bg-purple-50 hover:text-[#2e1065]'
          }`}
        >
          <Users className="h-5 w-5" />
          <span>Team Roster ({teamData?.members?.length || 0} Members)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('submission')}
          aria-current={activeSubTab === 'submission' ? 'page' : undefined}
          className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 sm:px-5 sm:text-base ${
            activeSubTab === 'submission'
              ? 'bg-[#2e1065] text-white shadow-md'
              : 'text-slate-600 hover:bg-purple-50 hover:text-[#2e1065]'
          }`}
        >
          <FileText className="h-5 w-5" />
          <span>Idea Submission & PPT</span>
        </button>
      </nav>

      {/* Tab Content 1: Roster */}
      {activeSubTab === 'roster' && (
        <div className="space-y-6">
          <Team2
            members={teamData?.members ?? []}
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          />
        </div>
      )}

      {/* Tab Content 2: Proposal Submission Form */}
      {activeSubTab === 'submission' && (
        <IdeaSubmissionForm
          existingSubmission={teamData?.submission}
          onSuccess={fetchTeam}
        />
      )}

    </div>
  );
};
