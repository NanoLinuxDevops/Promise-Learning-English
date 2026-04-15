"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguageStore } from "@/lib/i18n/context";
import {
  LuBookOpen,
  LuBrain,
  LuGamepad2,
  LuTrophy,
  LuVolume2,
  LuUsers,
} from "react-icons/lu";

const features = [
  {
    icon: LuGamepad2,
    titleKey: "landing.feature1.title" as const,
    descKey: "landing.feature1.desc" as const,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: LuBrain,
    titleKey: "landing.feature2.title" as const,
    descKey: "landing.feature2.desc" as const,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
  {
    icon: LuTrophy,
    titleKey: "landing.feature3.title" as const,
    descKey: "landing.feature3.desc" as const,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
];

const gameTypes = [
  { icon: "🃏", name_he: "כרטיסיות", name_en: "Flashcards" },
  { icon: "🔗", name_he: "התאמת מילים", name_en: "Word Match" },
  { icon: "✏️", name_he: "השלמת חסר", name_en: "Fill in Blank" },
  { icon: "🎧", name_he: "הכתבה", name_en: "Dictation" },
  { icon: "🧩", name_he: "בניית משפטים", name_en: "Sentence Builder" },
  { icon: "🎤", name_he: "הגייה", name_en: "Pronunciation" },
  { icon: "📖", name_he: "סיפורים", name_en: "Stories" },
];

export default function LandingPage() {
  const { t, isHebrew } = useLanguageStore();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="text-6xl md:text-7xl mb-6"
            >
              📚
            </motion.div>

            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              <span className="text-primary">{t("landing.title")}</span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground mb-4">
              {t("landing.subtitle")}
            </p>

            <p className="text-base md:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              {t("landing.description")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button size="lg" className="text-lg px-8 py-6 gap-2">
                  <LuBookOpen className="h-5 w-5" />
                  {t("landing.startFree")}
                </Button>
              </Link>
              <Link href="/lessons">
                <Button variant="outline" size="lg" className="text-lg px-8 py-6 gap-2">
                  <LuVolume2 className="h-5 w-5" />
                  {isHebrew() ? "צפו בשיעורים" : "Browse Lessons"}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className={`inline-flex p-3 rounded-xl ${feature.bg} mb-4`}>
                    <feature.icon className={`h-8 w-8 ${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{t(feature.titleKey)}</h3>
                  <p className="text-sm text-muted-foreground">{t(feature.descKey)}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Games Preview */}
      <section className="bg-muted/50 py-16">
        <div className="container mx-auto px-4">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-2xl md:text-3xl font-bold text-center mb-10"
          >
            {isHebrew() ? "7 סוגי משחקים ללמידה יעילה" : "7 Game Types for Effective Learning"}
          </motion.h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {gameTypes.map((game, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.05 }}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background shadow-sm"
              >
                <span className="text-3xl">{game.icon}</span>
                <span className="text-xs font-medium text-center">
                  {isHebrew() ? game.name_he : game.name_en}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "100+", label: isHebrew() ? "מילים" : "Words" },
            { value: "10", label: isHebrew() ? "שיעורים" : "Lessons" },
            { value: "7", label: isHebrew() ? "משחקים" : "Games" },
            { value: "A1-A2", label: isHebrew() ? "רמות" : "Levels" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <p className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</p>
              <p className="text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary/5 py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <LuUsers className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              {isHebrew() ? "מוכנים להתחיל?" : "Ready to start?"}
            </h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              {isHebrew()
                ? "הצטרפו עכשיו והתחילו ללמוד אנגלית בדרך הכי כיפית שיש!"
                : "Join now and start learning English the most fun way possible!"}
            </p>
            <Link href="/dashboard">
              <Button size="lg" className="text-lg px-8">
                {t("landing.startFree")}
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 AnglitApp (אנגליט). {isHebrew() ? "כל הזכויות שמורות." : "All rights reserved."}</p>
        </div>
      </footer>
    </div>
  );
}
