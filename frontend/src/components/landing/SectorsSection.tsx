import React from 'react';
import {
  ArrowRight,
  Factory,
  HeartPulse,
  Sprout,
  Bot,
  Coins,
  GraduationCap,
  Building2,
  Cpu,
} from '@/components/ui/google-material-icons';
import { ScrollReveal } from '../common/ScrollReveal';
import { SpecialText } from '../ui/special-text';
import { CoverflowCarousel, type CoverflowSlide } from '../ui/coverflow-carousel';

interface SectorItem {
  id: string;
  trackNum: string;
  name: string;
  category: string;
  focus: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SECTORS_DATA: SectorItem[] = [
  {
    id: 'agriculture',
    trackNum: 'TRACK 01',
    name: 'Agriculture',
    category: 'AGRITECH',
    focus: 'Precision crop analytics, smart irrigation, yield forecasting & automated farm intelligence.',
    image: '/sectors/sector03_agriculture.jpg',
    icon: Sprout,
  },
  {
    id: 'healthcare',
    trackNum: 'TRACK 02',
    name: 'Health Care',
    category: 'HEALTHCARE & MEDTECH',
    focus: 'AI clinical diagnostics, medical imaging, precision health monitoring & patient care systems.',
    image: '/sectors/sector02_healthcare.jpg',
    icon: HeartPulse,
  },
  {
    id: 'digital-trust',
    trackNum: 'TRACK 03',
    name: 'Digital Trust and Security',
    category: 'CYBERSECURITY & TRUST',
    focus: 'AI fraud detection, privacy-preserving systems, deepfake defense & zero-trust security.',
    image: '/sectors/track04_cybersecurity.jpg',
    icon: Coins,
  },
  {
    id: 'smart-automation',
    trackNum: 'TRACK 04',
    name: 'Smart Automation',
    category: 'INTELLIGENT WORKFLOWS',
    focus: 'Autonomous agents, intelligent process automation, predictive orchestration & edge AI.',
    image: '/sectors/sector09_iot.jpg',
    icon: Cpu,
  },
  {
    id: 'smart-education',
    trackNum: 'TRACK 05',
    name: 'Smart Education',
    category: 'EDTECH & LEARNING',
    focus: 'Adaptive AI tutoring, personalized learning analytics, skill assessment & interactive labs.',
    image: '/sectors/sector07_edtech.jpg',
    icon: GraduationCap,
  },
  {
    id: 'public-services',
    trackNum: 'TRACK 06',
    name: 'Public Services and Governance',
    category: 'CIVICTECH & GOVERNANCE',
    focus: 'Citizen grievance intelligence, smart urban infrastructure & transparent public service delivery.',
    image: '/sectors/sector08_smart_city.jpg',
    icon: Building2,
  },
  {
    id: 'industry-5',
    trackNum: 'TRACK 07',
    name: 'Industry 5.0',
    category: 'HUMAN-CENTRIC INDUSTRY',
    focus: 'Human-robot collaboration, sustainable smart factories, digital twins & predictive maintenance.',
    image: '/sectors/sector01_industry.jpg',
    icon: Factory,
  },
  {
    id: 'robotics-drones',
    trackNum: 'TRACK 08',
    name: 'Robotics and Drones',
    category: 'AUTONOMOUS SYSTEMS',
    focus: 'Autonomous UAV navigation, drone swarms, intelligent manipulators & field robotics.',
    image: '/sectors/sector05_robotics_drones.jpg',
    icon: Bot,
  },
];

const SECTOR_SLIDES: CoverflowSlide[] = SECTORS_DATA.map((sector) => ({
  src: sector.image,
  alt: sector.name,
  title: sector.name,
  subtitle: `${sector.trackNum} • ${sector.category}`,
  meta: [
    { label: "Track", value: sector.trackNum },
    { label: "Category", value: sector.category },
    { label: "Focus", value: sector.focus },
  ],
}));

interface SectorsSectionProps {
  setActiveTab: (tab: string) => void;
}

export const SectorsSection: React.FC<SectorsSectionProps> = ({ setActiveTab }) => {
  return (
    <section id="sectors" className="py-20 bg-gradient-to-b from-purple-100/50 via-purple-50/55 to-white/55 backdrop-blur-[2px] border-b border-purple-300/70 relative overflow-hidden select-none scroll-mt-20">
      
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-fuchsia-300/25 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <ScrollReveal direction="up" distance={20} duration={700} className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="inline-flex flex-wrap items-baseline justify-center gap-3 sm:gap-5 text-3xl sm:text-5xl font-black text-slate-900 tracking-tight font-sans">
            <span style={{ fontFamily: '"Momo Signature", cursive', fontWeight: 400 }}>Innovation</span>
            <SpecialText inView once speed={28} className="text-[#7c3aed] font-extrabold tracking-wide">SECTORS</SpecialText>
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 font-sans max-w-xl mx-auto">
            Key technology domains curating real-world problem statements for VyugamAI 2027. Swipe or use arrow keys to browse sectors.
          </p>
        </ScrollReveal>
      </div>

      {/* 3D Coverflow Carousel Showcase */}
      <div className="relative w-full max-w-6xl mx-auto px-4">
        <CoverflowCarousel
          slides={SECTOR_SLIDES}
          cardWidth="clamp(185px, 52vw, 310px)"
          rotate={44}
          depth={0.6}
          perspective={3}
          falloff={0.56}
          fade={0.15}
          showCaption={true}
          showNavigation={true}
          showPagination={true}
          cardClassName="border-2 border-purple-200/90 shadow-2xl hover:border-[#6D15C2] transition-colors"
        />

        {/* CTA Button to Explore Track Problems */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setActiveTab('problems')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#6D15C2] hover:bg-[#58119e] text-white font-mono text-xs sm:text-sm font-black tracking-wider uppercase shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer rounded-none border border-purple-400/40"
          >
            <span>EXPLORE SECTORS</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </section>
  );
};

export default SectorsSection;
