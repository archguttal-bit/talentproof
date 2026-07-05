"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAuth } from "@/components/Providers";

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    setName(user.name);
    setBio(user.bio);
  }, [user, router]);

  if (!user) return null;

  const handleSave = async () => {
    setSaving(true);
    const skills = skillsInput
      ? skillsInput.split(",").map((s) => s.trim()).filter(Boolean)
      : user.skills;
    updateUser({ name, bio, skills });
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen">
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl md:text-4xl font-bold mb-2">
            Your <span className="text-gradient">Profile</span>
          </h1>
          <p className="text-text-muted">Manage your account and skills</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Avatar Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <GlassCard glow="primary" hover={false}>
              <div className="text-center">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/20">
                  <span className="text-white font-bold text-3xl">{user.avatar}</span>
                </div>
                <h2 className="text-xl font-semibold">{user.name}</h2>
                <p className="text-sm text-text-muted capitalize">{user.role}</p>
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="text-sm text-text-muted space-y-1">
                    <p>Assessments: {user.completedAssessments.length}</p>
                    <p>Certificates: {user.certificates.length}</p>
                    <p>Skills: {user.skills.length}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Button variant="danger" size="sm" className="w-full" onClick={handleLogout}>
                    Sign Out
                  </Button>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Edit Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="md:col-span-2"
          >
            <GlassCard glow="secondary" hover={false}>
              <h2 className="text-lg font-semibold mb-6">Edit Profile</h2>
              <div className="space-y-5">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  label="Email"
                  value={user.email}
                  disabled
                  className="opacity-60"
                />
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-text-muted">Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    rows={3}
                    className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-text-muted/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 resize-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-text-muted">Skills (comma-separated)</label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {user.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium border border-primary/20"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <Input
                    placeholder="React, TypeScript, Node.js..."
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="gradient"
                    loading={saving}
                    onClick={handleSave}
                  >
                    Save Changes
                  </Button>
                  <Button variant="ghost" onClick={() => router.push("/dashboard")}>
                    Cancel
                  </Button>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
