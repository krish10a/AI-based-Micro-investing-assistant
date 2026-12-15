'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Canvas } from '@react-three/fiber';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Hero3D from '@/components/landing/Hero3D';
import FeatureCard from '@/components/landing/FeatureCard';
import StatsSection from '@/components/landing/StatsSection';
import ParallaxSection from '@/components/landing/ParallaxSection';
import ParticleBackground from '@/components/landing/ParticleBackground';
import MagneticButton from '@/components/landing/MagneticButton';
import { Sparkles, ArrowRight, Zap, Target, ShieldCheck } from 'lucide-react';
import { Providers } from '@/components/providers';

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    title: 'Micro-Investing',
    description: 'Start investing with as little as ₹10. Build wealth gradually without financial stress.',
    icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  {
    title: 'AI-Powered Insights',
    description: 'Get personalized investment recommendations powered by advanced machine learning models.',
    icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
  },
  {
    title: 'Goal-Based Planning',
    description: 'Set financial goals and track your progress with intelligent automated investing strategies.',
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  },
];

const stats = [
  { value: '₹10', rawValue: 10, suffix: '', label: 'Minimum Micro-SIP', color: 'amber' as const },
  { value: '3 Clusters', rawValue: 3, suffix: ' Clusters', label: 'ML Investor Profiles', color: 'cyan' as const },
  { value: '5 Models', rawValue: 5, suffix: ' Models', label: 'NVIDIA NIM Advisory Pool', color: 'white' as const },
  { value: '85 Tests', rawValue: 85, suffix: ' Tests', label: 'Automated Guardrail Suite', color: 'amber' as const },
];

function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [bgGradient, setBgGradient] = useState('rgba(10, 10, 10, 1)');
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let rafId: number;
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };

    const updateGradient = () => {
      const { x, y } = mouseRef.current;
      setBgGradient(
        `radial-gradient(circle at ${50 + x * 20}% ${50 + y * 10}%, rgba(245, 158, 11, 0.05) 0%, rgba(10, 10, 10, 1) 80%)`
      );
      rafId = requestAnimationFrame(updateGradient);
    };

    window.addEventListener('mousemove', handleMouseMove);
    rafId = requestAnimationFrame(updateGradient);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const targets = ['.hero-badge', '.hero-title span', '.hero-subtitle', '.hero-buttons', '.hero-stats'];
      const activeTargets = targets.filter(t => document.querySelector(t));
      
      if (activeTargets.length === 0) return;

      const tl = gsap.timeline({
        defaults: { ease: 'power4.out' },
      });

      if (document.querySelector('.hero-badge')) {
        tl.from('.hero-badge', {
          opacity: 0,
          y: -30,
          duration: 1,
        });
      }

      if (document.querySelectorAll('.hero-title span').length > 0) {
        tl.from('.hero-title span', {
          opacity: 0,
          y: 40,
          duration: 1,
          stagger: 0.2,
        }, '-=0.6');
      }

      if (document.querySelector('.hero-subtitle')) {
        tl.from('.hero-subtitle', {
          opacity: 0,
          y: 20,
          duration: 0.8,
        }, '-=0.6');
      }

      if (document.querySelector('.hero-buttons')) {
        tl.from('.hero-buttons', {
          opacity: 0,
          y: 20,
          duration: 0.8,
        }, '-=0.4');
      }

      if (document.querySelector('.hero-stats')) {
        tl.from('.hero-stats', {
          opacity: 0,
          y: 60,
          duration: 1,
        }, '-=0.4');
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col bg-[#0a0a0a] text-white selection:bg-amber-500 selection:text-black">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          className="relative overflow-hidden pt-28 pb-24 lg:pb-36 min-h-[100vh] flex items-center"
          style={{ background: bgGradient }}
        >
          {/* Animated Background Layers */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <ParticleBackground />
            
            {/* Massive Mesh Glows */}
            <div className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] bg-amber-500/10 rounded-full blur-[150px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-[40rem] h-[40rem] bg-blue-500/5 rounded-full blur-[150px] animate-pulse [animation-delay:2s]" />
          </div>

          {/* 3D Visualizer */}
          <div className="absolute inset-0 pointer-events-none z-0 opacity-60">
            <Canvas
              camera={{ position: [0, 0, 8], fov: 45 }}
              style={{ background: 'transparent' }}
            >
              <ambientLight intensity={0.6} />
              <pointLight position={[5, 5, 5]} intensity={1.5} color="#f59e0b" />
              <pointLight position={[-5, -3, -5]} intensity={0.8} color="#06b6d4" />
              <fog attach="fog" args={['#0a0a0a', 10, 25]} />
              <Hero3D />
            </Canvas>
          </div>

          {/* Content Surface */}
          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
            <div className="text-center space-y-12">
              {/* Premium Badge */}
              <div className="hero-badge flex justify-center">
                <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl">
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span className="text-zinc-400 font-black text-[10px] uppercase tracking-[0.3em] flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    AI Engine v2.0 Live
                  </span>
                </div>
              </div>

              {/* Headline Surface */}
              <div className="space-y-4">
                <h1 className="hero-title text-5xl sm:text-7xl md:text-9xl font-black tracking-tighter leading-[0.9]">
                  <span className="bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent block">
                    Invest Smart.
                  </span>
                  <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600 bg-clip-text text-transparent block drop-shadow-[0_0_30px_rgba(245,158,11,0.3)]">
                    Start Small.
                  </span>
                </h1>
                
                <p className="hero-subtitle text-xl md:text-2xl text-zinc-400 max-w-3xl mx-auto font-medium leading-relaxed">
                  Join the revolution of <span className="text-white font-bold">Micro-Investing</span>. 
                  Build your legacy with just ₹10. Our AI-driven engine handles the complexity while you watch your wealth grow.
                </p>
              </div>

              {/* CTA Group */}
              <div className="hero-buttons flex flex-col sm:flex-row items-center justify-center gap-8">
                <MagneticButton
                  href="/login"
                  variant="primary"
                  size="lg"
                  className="!px-12 !py-6 !rounded-[2rem] font-black uppercase tracking-widest text-lg shadow-[0_0_50px_rgba(245,158,11,0.2)] hover:shadow-amber-500/40 transition-all flex items-center gap-3"
                >
                  Start Your Journey
                  <ArrowRight className="w-6 h-6" />
                </MagneticButton>
                
                <div className="flex items-center gap-4">
                   <div className="flex -space-x-3">
                      {[
                        { label: 'ML', cls: 'from-amber-500 to-orange-600 text-black' },
                        { label: 'AI', cls: 'from-cyan-500 to-blue-600 text-black' },
                        { label: 'SIP', cls: 'from-emerald-500 to-teal-600 text-black' },
                      ].map(badge => (
                        <div key={badge.label} className={`w-10 h-10 rounded-full border-2 border-[#0a0a0a] bg-gradient-to-br ${badge.cls} flex items-center justify-center text-[10px] font-black`}>
                           {badge.label}
                        </div>
                      ))}
                   </div>
                   <div className="text-left">
                      <p className="text-white font-black text-sm tracking-tight">SEBI-Safe Guardrails</p>
                      <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Student &amp; Earner Presets</p>
                   </div>
                </div>
              </div>

              {/* Stats Surface */}
              <div className="hero-stats pt-12">
                <StatsSection stats={stats} />
              </div>
            </div>
          </div>

          {/* Scroll Visual */}
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 text-zinc-600 opacity-40">
             <span className="text-[10px] font-black uppercase tracking-[0.4em] [writing-mode:vertical-lr]">Scroll</span>
             <div className="w-px h-12 bg-gradient-to-b from-white/20 to-transparent" />
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 lg:py-36 relative bg-[#0d0d0d]" id="features">
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,158,11,0.03)_0%,transparent_50%)]" />
           
           <div className="max-w-7xl mx-auto px-6 lg:px-8">
              <div className="text-center mb-24 space-y-4">
                 <div className="flex justify-center">
                    <span className="px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-black uppercase tracking-[0.3em]">The Ecosystem</span>
                 </div>
                 <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter">
                   Why Micro Invest?
                 </h2>
                 <p className="text-zinc-500 text-lg max-w-2xl mx-auto font-medium">
                   We&apos;ve engineered every detail to make wealth creation a natural part of your daily life.
                 </p>
              </div>

              <div className="grid lg:grid-cols-3 gap-12">
                {features.map((feature, index) => (
                  <FeatureCard
                    key={index}
                    title={feature.title}
                    description={feature.description}
                    icon={feature.icon}
                    index={index}
                  />
                ))}
              </div>
           </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-20 bg-[#0b0b0b] border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="text-center mb-14 space-y-3">
              <span className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-[0.3em]">Workflow</span>
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">How Micro Invest Works</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { step: '01', title: 'Onboard Cash Flow', desc: 'Pick an Indian earner preset or enter income, expenses, and dependents to compute net investable surplus.' },
                { step: '02', title: 'ML + Diagnostic Tiering', desc: 'K-Means behavioral clustering and our 5-tier health engine size your emergency runway before equity SIPs.' },
                { step: '03', title: 'Goal SIPs & Aura AI', desc: 'Track recurring goals and ask Aura AI anything via our verified NVIDIA NIM multi-model reasoning pool.' },
              ].map((item) => (
                <div key={item.step} className="glass-card rounded-2xl p-6 border border-white/10">
                  <div className="text-amber-500 font-black text-xs tracking-widest uppercase mb-2">Step {item.step}</div>
                  <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Intelligence Section (Parallax) */}
        <section id="security">
        <ParallaxSection speed={0.3} className="py-24 lg:py-36 bg-[#0a0a0a] border-y border-white/5">
           <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
              <div className="w-full lg:w-1/2 min-w-0 space-y-8">
                 <div className="w-16 h-16 rounded-[2rem] bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-2xl shadow-blue-500/30">
                    <ShieldCheck className="w-8 h-8 text-white" />
                 </div>
<h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter leading-tight">
  Fortified by <span className="text-cyan-400">Institutional</span> Security.
</h2>
<p className="text-zinc-400 text-base md:text-lg font-medium leading-relaxed">
  Every transaction is encrypted and verified through state-of-the-art blockchain-inspired ledgers. Your wealth is as safe as your vision is bold.
</p>
                 <div className="flex flex-wrap gap-6">
                    <div className="flex items-center gap-3 text-white font-bold">
                       <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                       </div>
                       AES-256 Encryption
                    </div>
                    <div className="flex items-center gap-3 text-white font-bold">
                       <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                       </div>
                       ISO 27001 Certified
                    </div>
                 </div>
              </div>

              <div className="w-full lg:w-1/2 min-w-0 relative">
                 <div className="aspect-square w-full max-w-lg mx-auto rounded-[3rem] bg-gradient-to-br from-white/10 to-transparent border border-white/10 flex items-center justify-center p-12 overflow-hidden group">
                    <div className="absolute inset-0 bg-blue-500/10 blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Zap className="w-32 h-32 text-white opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />

                    {/* Floating UI Elements */}
                    <div className="absolute top-10 right-10 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl animate-float">
                       <div className="w-12 h-2 bg-emerald-400 rounded-full mb-3" />
                       <div className="w-8 h-1 bg-zinc-700 rounded-full" />
                    </div>
                 </div>
              </div>
           </div>
        </ParallaxSection>
        </section>

        {/* Final CTA */}
        <section className="py-24 lg:py-40 relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-500/5 to-transparent" />
           
           <div className="relative max-w-5xl mx-auto px-6 text-center space-y-10">
              <h2 className="text-4xl sm:text-6xl md:text-8xl font-black text-white tracking-tighter leading-none">
                 The future belongs to <br />
                 <span className="text-amber-500 italic">those who start.</span>
              </h2>
              <p className="text-zinc-400 text-lg sm:text-xl font-medium max-w-2xl mx-auto">
                Build disciplined monthly SIP habits calibrated to your real income, expenses, and goals. Your first smart plan takes under two minutes.
              </p>
              
              <div className="flex flex-col items-center gap-6">
                <MagneticButton
                  href="/login"
                  variant="primary"
                  size="lg"
                  className="!px-12 !py-6 !rounded-[2.5rem] bg-amber-500 text-black font-black uppercase tracking-[0.2em] text-lg sm:text-xl shadow-[0_0_100px_rgba(245,158,11,0.2)] hover:scale-105 transition-transform"
                >
                  Start Free Analysis
                </MagneticButton>
                <p className="text-zinc-600 text-xs font-black uppercase tracking-[0.4em]">Instant Simulation. Policy Guardrailed.</p>
              </div>
           </div>
        </section>
      </main>

      <Footer />

      <style jsx global>{`
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}
.animate-float {
  animation: float 6s ease-in-out infinite;
}
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-shimmer {
          animation: shimmer 3s infinite linear;
        }
      `}</style>
    </div>
  );
}

export default function HomeWithProviders() {
  return (
    <Providers>
      <Home />
    </Providers>
  );
}
