"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguageStore } from "@/lib/i18n/context";
import { signIn, signUp } from "@/lib/auth/firebase-auth";
import { createUser, getUser } from "@/lib/db/firebase";
import { useUserStore } from "@/lib/stores/userStore";
import { LuMail, LuLock, LuUser, LuLoader } from "react-icons/lu";

export default function AuthPage() {
  const { isHebrew } = useLanguageStore();
  const router = useRouter();
  const { setUser } = useUserStore();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError(isHebrew() ? "נא להזין שם" : "Please enter your name");
          setLoading(false);
          return;
        }
        const firebaseUser = await signUp(email, password, name);
        await createUser(firebaseUser.uid, {
          email: firebaseUser.email!,
          name: name.trim(),
        });
        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email!,
          name: name.trim(),
          streak_count: 0,
          total_xp: 0,
          level: 1,
          created_at: new Date().toISOString(),
        });
      } else {
        const firebaseUser = await signIn(email, password);
        const userData = await getUser(firebaseUser.uid);
        if (userData) {
          setUser({
            id: firebaseUser.uid,
            email: (userData as Record<string, unknown>).email as string,
            name: (userData as Record<string, unknown>).name as string,
            streak_count: (userData as Record<string, unknown>).streak_count as number || 0,
            total_xp: (userData as Record<string, unknown>).total_xp as number || 0,
            level: (userData as Record<string, unknown>).level as number || 1,
            created_at: ((userData as Record<string, unknown>).created_at as string) || new Date().toISOString(),
          });
        } else {
          // User exists in Auth but not in Firestore — create document
          await createUser(firebaseUser.uid, {
            email: firebaseUser.email!,
            name: firebaseUser.displayName || firebaseUser.email!.split("@")[0],
          });
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email!,
            name: firebaseUser.displayName || firebaseUser.email!.split("@")[0],
            streak_count: 0,
            total_xp: 0,
            level: 1,
            created_at: new Date().toISOString(),
          });
        }
      }
      router.push("/dashboard");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/email-already-in-use") {
        setError(isHebrew() ? "כתובת המייל כבר רשומה" : "Email already in use");
      } else if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        setError(isHebrew() ? "מייל או סיסמה שגויים" : "Invalid email or password");
      } else if (code === "auth/weak-password") {
        setError(isHebrew() ? "הסיסמה חייבת להכיל לפחות 6 תווים" : "Password must be at least 6 characters");
      } else if (code === "auth/invalid-email") {
        setError(isHebrew() ? "כתובת מייל לא תקינה" : "Invalid email address");
      } else {
        setError(isHebrew() ? "משהו השתבש, נסו שוב" : "Something went wrong, please try again");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader className="text-center">
            <span className="text-4xl mb-2 block">📚</span>
            <CardTitle className="text-2xl">
              {isSignUp
                ? isHebrew() ? "הרשמה לאנגליט" : "Sign up for AnglitApp"
                : isHebrew() ? "התחברות לאנגליט" : "Sign in to AnglitApp"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div className="relative">
                  <LuUser className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder={isHebrew() ? "שם מלא" : "Full name"}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10"
                  />
                </div>
              )}

              <div className="relative">
                <LuMail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder={isHebrew() ? "כתובת מייל" : "Email address"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>

              <div className="relative">
                <LuLock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder={isHebrew() ? "סיסמה" : "Password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>

              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <LuLoader className="h-4 w-4 animate-spin" />
                ) : isSignUp ? (
                  isHebrew() ? "הרשמה" : "Sign Up"
                ) : (
                  isHebrew() ? "התחברות" : "Sign In"
                )}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">
                {isSignUp
                  ? isHebrew() ? "כבר יש לכם חשבון?" : "Already have an account?"
                  : isHebrew() ? "אין לכם חשבון?" : "Don't have an account?"}
              </span>{" "}
              <button
                onClick={() => { setIsSignUp(!isSignUp); setError(""); }}
                className="text-primary font-semibold hover:underline"
              >
                {isSignUp
                  ? isHebrew() ? "התחברו" : "Sign in"
                  : isHebrew() ? "הירשמו" : "Sign up"}
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
