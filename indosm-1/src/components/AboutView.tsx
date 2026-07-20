import React from 'react';
import { Target, Lightbulb, Compass, Award, ShieldAlert, BookOpen } from 'lucide-react';

interface AboutViewProps {
  theme: 'dark' | 'light';
}

export default function AboutView({ theme }: AboutViewProps) {
  const values = [
    {
      title: 'Affordable Premium',
      desc: 'We reject the model of charging thousands of rupees for standard lessons. High-quality practical education must be made affordable to every school and engineering student.',
      icon: <Award className="w-5 h-5 text-blue-500" />
    },
    {
      title: 'Actionable & Practical',
      desc: 'No useless dry slides. Every course, booklet, and circuit schematic focuses on showing you how to compile, debug, construct, and execute systems.',
      icon: <Lightbulb className="w-5 h-5 text-blue-500" />
    },
    {
      title: 'Lifetime Accessibility',
      desc: 'When you purchase any product, you own it. Absolutely no recurring credit card billing, hidden parameters, or expiring study folders.',
      icon: <Compass className="w-5 h-5 text-blue-500" />
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      {/* Title */}
      <div className="text-center space-y-4">
        <h1 className={`font-display font-bold text-3xl sm:text-5xl ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Our Mission & Vision
        </h1>
        <p className={`text-base max-w-2xl mx-auto leading-relaxed ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          INDOSM is an educational SaaS platform built to empower students with valuable mechanical, electronic, programming, and AI tools.
        </p>
      </div>

      {/* Story */}
      <section className={`p-6 sm:p-8 rounded-3xl border space-y-4 ${
        theme === 'dark' ? 'bg-[#111625]/20 border-gray-800' : 'bg-white border-gray-100 shadow-sm'
      }`}>
        <div className="flex items-center gap-2 text-blue-500 font-bold text-sm uppercase tracking-wider font-mono">
          <BookOpen className="w-4 h-4" />
          <span>The INDOSM Story</span>
        </div>
        <h3 className={`text-xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Built for Students, by Educators
        </h3>
        <p className={`text-xs sm:text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
          We observed that traditional university courses focus heavily on abstract formulas, leaving freshmen struggling to write active software or build hardware. Meanwhile, high-quality bootcamps charge commercial corporate rates that are completely out of reach for average students.
        </p>
        <p className={`text-xs sm:text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
          INDOSM was established to bridge this critical gap. By packaging recorded visual modules, fully-commented circuit diagrams, and pre-formatted prompt templates, we enable students to learn complex practical technologies at the price of a single academic textbook.
        </p>
      </section>

      {/* Core Values */}
      <section className="space-y-8">
        <h3 className={`text-xl font-bold font-display text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Our Core Pillars
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((v, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-2xl border space-y-3 ${
                theme === 'dark' ? 'bg-gray-900/40 border-gray-800' : 'bg-white border-gray-100 shadow-sm'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                {v.icon}
              </div>
              <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {v.title}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Future goals */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-4">
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-blue-500">
            <Target className="w-4 h-4" />
            <span>Looking Ahead</span>
          </div>
          <h3 className={`text-xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Empowering 100,000+ Aspiring Engineers
          </h3>
          <p className="text-xs leading-relaxed text-gray-500">
            Our near-term roadmap includes launching dedicated simulators for embedded hardware, setting up standard doubt-solving student communities, and providing verified blockchain certificates of completion to boost student resumes in interviews.
          </p>
        </div>
        <div className="relative rounded-2xl overflow-hidden aspect-video bg-gray-900/50 border border-gray-800">
          <img
            src="https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=600&auto=format&fit=crop&q=80"
            alt="Robotics and future engineering vision"
            className="w-full h-full object-cover opacity-80"
          />
        </div>
      </section>
    </div>
  );
}
