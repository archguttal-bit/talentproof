"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import GlowingBorder from "@/components/ui/GlowingBorder";
import FloatingOrbs from "@/components/ui/FloatingOrbs";
import BrandLogo from "@/components/BrandLogo";

const fadeUp = {
  initial: { opacity: 0, y: 50 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: {
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
};

function SectionTitle({ label, title, subtitle }: { label: string; title: React.ReactNode; subtitle: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
      className="text-center mb-16"
    >
      <motion.span
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="inline-block px-4 py-1.5 rounded-full glass text-xs font-medium text-primary-light tracking-wider uppercase mb-5"
      >
        {label}
      </motion.span>
      <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight mb-5">
        {title}
      </h2>
      <p className="text-text-muted text-lg max-w-2xl mx-auto leading-relaxed">
        {subtitle}
      </p>
      <div className="w-20 h-1 bg-gradient-to-r from-primary to-secondary rounded-full mx-auto mt-6" />
    </motion.div>
  );
}

function CountUp({ value, suffix = "" }: { value: string; suffix?: string }) {
  return (
    <span className="text-4xl md:text-5xl font-bold">
      <span className="text-gradient">{value}</span>
      {suffix}
    </span>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      <FloatingOrbs />

      {/* ───── HERO ───── */}
      <section className="relative min-h-screen flex items-center justify-center px-4 pt-24 pb-16 overflow-hidden">
        <div className="absolute inset-0 z-[1]">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px] animate-pulse-slow" />
          <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: "2s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary/5 rounded-full blur-[180px]" />
        </div>

        <motion.div
          initial="initial"
          animate="animate"
          variants={stagger}
          className="relative z-10 max-w-5xl mx-auto text-center"
        >
          {/* Badge */}
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full glass border border-primary/20 mb-8 group hover:border-primary/40 transition-colors"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
            </span>
            <span className="text-sm text-text-muted group-hover:text-foreground transition-colors">
              AI-Powered Skill Verification Platform
            </span>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            variants={fadeUp}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold leading-[0.95] tracking-tight mb-6"
          >
            <span className="text-gradient">Verify Skills.</span>
            <br />
            <span className="text-foreground">Hire With</span>
            <br />
            <span className="relative">
              <span className="text-gradient">Confidence.</span>
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 1.5, duration: 0.8, ease: "easeInOut" }}
                className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-primary to-secondary rounded-full"
              />
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            className="text-lg md:text-xl lg:text-2xl text-text-muted max-w-3xl mx-auto mb-10 leading-relaxed"
          >
            TalentProof uses advanced AI to evaluate technical skills in real-time.
            <span className="text-foreground font-medium"> No bias. No guesswork.</span>{" "}
            Just pure, verifiable proof of what candidates can actually do.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-4 mb-14">
            <Link href="/register">
              <motion.div
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="relative"
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-primary via-primary-light to-secondary rounded-2xl blur-lg opacity-60 group-hover:opacity-100 transition-opacity animate-pulse-slow" />
                <Button
                  variant="gradient"
                  size="lg"
                  className="relative text-base px-8 py-4 shadow-2xl shadow-primary/30"
                >
                  <span className="flex items-center gap-2.5 text-[15px]">
                    Create Session
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </span>
                </Button>
              </motion.div>
            </Link>

            <Link href="/join-session">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button
                  variant="secondary"
                  size="lg"
                  className="text-base px-8 py-4 border-2 hover:border-primary/60"
                >
                  <span className="flex items-center gap-2.5 text-[15px]">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                    </svg>
                    Attempt Test
                  </span>
                </Button>
              </motion.div>
            </Link>
          </motion.div>

          {/* Tech tags */}
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            {["React", "Python", "AWS", "System Design", "TypeScript", "Docker"].map((skill, i) => (
              <motion.span
                key={skill}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8 + i * 0.08 }}
                whileHover={{ scale: 1.08, borderColor: "rgba(96,165,250,0.5)" }}
                className="px-4 py-2 rounded-full glass text-sm text-text-muted border border-border/50 hover:text-foreground transition-all cursor-default"
              >
                {skill}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs text-text-muted/50 uppercase tracking-widest">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="w-5 h-8 rounded-full border border-text-muted/30 flex items-start justify-center pt-1.5"
          >
            <div className="w-1 h-2 rounded-full bg-text-muted/50" />
          </motion.div>
        </motion.div>
      </section>

      {/* ───── STATS BANNER ───── */}
      <section className="py-16 px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="glass rounded-3xl p-8 md:p-12 border border-primary/10"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
              {[
                { value: "10K+", label: "Assessments Completed" },
                { value: "5K+", label: "Certificates Issued" },
                { value: "500+", label: "Trusted Companies" },
                { value: "94%", label: "Accuracy Rate" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center"
                >
                  <CountUp value={stat.value} />
                  <p className="text-text-muted text-sm mt-2">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ───── FEATURES ───── */}
      <section className="py-24 px-4 relative z-10" id="features">
        <div className="max-w-6xl mx-auto">
          <SectionTitle
            label="Features"
            title={
              <>
                Built for{" "}
                <span className="text-gradient">Modern Hiring</span>
              </>
            }
            subtitle="Three powerful pillars that make TalentProof the most trusted skill verification platform."
          />

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                number: "01",
                title: "AI Evaluation",
                desc: "Our advanced AI analyzes every answer in real-time, assessing not just correctness but problem-solving approach, code quality, and depth of understanding.",
                highlights: ["Real-time analysis", "Deep skill mapping", "Bias-free scoring"],
                gradient: "from-primary via-primary-light to-secondary",
                icon: (
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                  </svg>
                ),
              },
              {
                number: "02",
                title: "Anti Cheat",
                desc: "Multi-layer proctoring with behavioral analytics, plagiarism detection, and AI-powered anomaly detection ensures every result is authentic.",
                highlights: ["Behavior tracking", "Plagiarism detection", "Session verification"],
                gradient: "from-secondary via-cyan-300 to-primary-light",
                icon: (
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                ),
              },
              {
                number: "03",
                title: "Certificates",
                desc: "Earn verifiable, blockchain-ready certificates with unique IDs. Share them instantly on LinkedIn, your portfolio, or with any employer.",
                highlights: ["Verifiable credentials", "Instant sharing", "Lifetime access"],
                gradient: "from-accent via-amber-400 to-primary-light",
                icon: (
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.75V16.5L12 14.25 7.5 16.5V3.75m9 0H18A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6A2.25 2.25 0 016 3.75h1.5m9 0h-9" />
                  </svg>
                ),
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
              >
                <GlowingBorder color={i === 0 ? "primary" : i === 1 ? "secondary" : "accent"}>
                  <GlassCard hover glow="none" className="h-full p-8">
                    {/* Number */}
                    <div className="flex items-start justify-between mb-6">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-white shadow-lg`}>
                        {feature.icon}
                      </div>
                      <span className="text-4xl font-black text-white/5 select-none">{feature.number}</span>
                    </div>

                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                    <p className="text-text-muted text-sm leading-relaxed mb-6">{feature.desc}</p>

                    <div className="space-y-2">
                      {feature.highlights.map((h) => (
                        <div key={h} className="flex items-center gap-2.5 text-sm">
                          <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${feature.gradient}`} />
                          <span className="text-text-muted">{h}</span>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </GlowingBorder>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── HOW IT WORKS ───── */}
      <section className="py-24 px-4 relative z-10" id="how-it-works">
        <div className="max-w-6xl mx-auto">
          <SectionTitle
            label="How It Works"
            title={
              <>
                Three Steps to{" "}
                <span className="text-gradient">Success</span>
              </>
            }
            subtitle="From assessment to certificate in minutes. No fluff, just results."
          />

          <div className="relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent -translate-y-1/2" />

            <div className="grid md:grid-cols-3 gap-8 md:gap-12 relative">
              {[
                {
                  step: "01",
                  title: "Take an Assessment",
                  desc: "Choose from curated technical assessments across multiple domains and skill levels. Each test is designed by industry experts.",
                  color: "from-primary to-primary-light",
                },
                {
                  step: "02",
                  title: "Get AI Evaluated",
                  desc: "Our AI engine analyzes your responses in real-time, evaluating depth, accuracy, and problem-solving methodology.",
                  color: "from-secondary to-cyan-400",
                },
                {
                  step: "03",
                  title: "Earn Your Certificate",
                  desc: "Pass with the required score and instantly receive a verifiable certificate. Share it anywhere to prove your skills.",
                  color: "from-accent to-amber-400",
                },
              ].map((step, i) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ delay: i * 0.2, duration: 0.6 }}
                  className="relative flex flex-col items-center text-center"
                >
                  {/* Step icon */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
                    className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-3xl mb-6 shadow-xl relative z-10`}
                  >
                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      {i === 0 ? (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                      ) : i === 1 ? (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.75V16.5L12 14.25 7.5 16.5V3.75m9 0H18A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6A2.25 2.25 0 016 3.75h1.5m9 0h-9" />
                      )}
                    </svg>
                  </motion.div>

                  {/* Step number badge */}
                  <div className="absolute -top-3 -right-3 md:relative md:-top-0 md:-right-0 w-8 h-8 rounded-full glass-strong flex items-center justify-center z-20 border border-border/50 mb-4">
                    <span className="text-xs font-bold text-primary">{step.step}</span>
                  </div>

                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-text-muted text-sm leading-relaxed max-w-xs">{step.desc}</p>

                  {/* Arrow connector */}
                  {i < 2 && (
                    <div className="hidden md:block absolute top-10 -right-6 text-text-muted/20">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───── CTA ───── */}
      <section className="py-24 px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="relative rounded-3xl overflow-hidden"
          >
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-primary/5 to-secondary/10" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />

            {/* Glass overlay */}
            <div className="relative glass-strong p-10 md:p-16 lg:p-20 text-center border border-primary/10">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                className="mx-auto mb-8"
              >
                <BrandLogo size="hero" />
              </motion.div>

              <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-5">
                Ready to <span className="text-gradient">Transform</span> Your Hiring?
              </h2>
              <p className="text-text-muted text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
                Join hundreds of companies already using TalentProof to find top talent faster.
                Start with a free assessment session.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link href="/register">
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <Button
                      variant="gradient"
                      size="lg"
                      className="text-base px-10 py-4 shadow-2xl shadow-primary/30"
                    >
                      <span className="flex items-center gap-2.5 text-[15px]">
                        Get Started Free
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                      </span>
                    </Button>
                  </motion.div>
                </Link>
                <Link href="/join-session">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button variant="secondary" size="lg" className="text-base px-8 py-4 border-2">
                      Join Session
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>


    </div>
  );
}
