"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import confetti from "canvas-confetti";
import { LuStar, LuTrophy } from "react-icons/lu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguageStore } from "@/lib/i18n/context";
import type { Badge } from "@/types";

// XP Toast notification
export function XPToast({
  xp,
  show,
  onDone,
}: {
  xp: number;
  show: boolean;
  onDone: () => void;
}) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onDone, 2000);
      return () => clearTimeout(timer);
    }
  }, [show, onDone]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.8 }}
          className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full shadow-lg">
            <LuStar className="h-5 w-5 animate-pulse-xp" />
            <span className="font-bold text-lg">+{xp} XP</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Badge unlock modal
export function BadgeUnlockModal({
  badge,
  show,
  onClose,
}: {
  badge: Badge | null;
  show: boolean;
  onClose: () => void;
}) {
  const { t, isHebrew } = useLanguageStore();

  useEffect(() => {
    if (show) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [show]);

  if (!badge) return null;

  return (
    <Dialog open={show} onOpenChange={onClose}>
      <DialogContent className="text-center max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center">{t("badge.unlocked")}</DialogTitle>
        </DialogHeader>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="flex flex-col items-center gap-4 py-4"
        >
          <span className="text-6xl">{badge.icon}</span>
          <h3 className="text-xl font-bold">
            {isHebrew() ? badge.name_he : badge.name_en}
          </h3>
          <p className="text-muted-foreground">
            {isHebrew() ? badge.description_he : badge.description_en}
          </p>
        </motion.div>
        <Button onClick={onClose} className="w-full">
          <LuTrophy className="mr-2 h-4 w-4" />
          {t("common.close")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

// Completion confetti trigger
export function triggerConfetti() {
  const duration = 2000;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };

  frame();
}
