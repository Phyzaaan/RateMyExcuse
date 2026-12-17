"use client";

import { useEffect, useState } from "react";
import HeroSection from "./components/Hero";
import SituationPanel from "./components/SituationPanel";
import CommunityFeed from "./components/CommunityFeed";
import FooterNote from "./components/FooterNote";
import type { Verdict, Toast } from "./data/type";
import ToastMessage from "./components/ToastMessage";

import {
  setStoredUserData,
  getStoredUserData,
} from "./utils/libs/localStorage";

export default function Home() {
  const [excuse, setExcuse] = useState("");
  const [submittedExcuse, setSubmittedExcuse] = useState("");
  const [scenario, setScenario] = useState(
    "Creating a cool scenario for you...",
  );
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [loading, setLoading] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const [gameCount, setGameCount] = useState(5);
  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState("Unknown");
  const [avatar, setAvatar] = useState("/img/user.jpg");
  const [logedIn, setLogedIn] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  useEffect(() => {
    getStoredUserData(setGameCount, setUsername, setAvatar, setIsPremium);
  }, []);

  useEffect(() => {
    setStoredUserData(gameCount, username, avatar, isPremium);
  }, [gameCount, username, avatar, isPremium]);

  useEffect(() => {
    if (submittedExcuse || verdict) return;
    let valid = true;

    (async function startGame() {
      const res = await fetch("/api/chat/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        console.log(data.error);
        setStartError(data.error);
      }

      if (!valid) return;

      if (data.scenario) setScenario(data.scenario);
    })();
    return () => {
      valid = false;
    };
  }, [submittedExcuse, verdict]);

  useEffect(() => {
    let valid = true;
    (async function getUserData() {
      const res = await fetch("/api/getUserData", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        console.log(data.error);
        // setStartError(data.error);
      }

      if (!valid) return;

      if (data.username) setUsername(data.username);
      if (data.avatar) setAvatar(data.avatar);
      if (data.logedIn) setLogedIn(data.logedIn);
      if (data.user_id) setUserId(data.user_id);
    })();

    return () => {
      valid = false;
    };
  }, [gameCount]);

  function handleReset() {  
    setExcuse("");
    setScenario("Creating a cool scenario for you...");
    setSubmittedExcuse("");
    setVerdict(null);
    setLoading(false);
  }

  async function handleSubmit() {
    const text = excuse.trim();
    if (!text || startError) return;

    setLoading(true);

    if (!scenario) {
      setToast({
        message: "Unable to submit excuse. Please try again.",
        success: false,
      });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/chat/verdict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ scenario, excuse: text }),
      });

      const verdictData = await res.json();

      if (!res.ok || verdictData.error) {
        throw new Error(verdictData.error || "Failed to fetch verdict.");
      }

      setVerdict(verdictData);
      setSubmittedExcuse(text);
      setGameCount((prevCount) => Math.max(prevCount - 1, 0));
    } catch (error) {
      console.error(error);
      setToast({
        message: "Unable to get a verdict. Please try again.",
        success: false,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleShare() {
    if (!submittedExcuse || !scenario || !verdict) {
      setToast({ message: "No excuse to share yet.", success: false });
      return;
    }

    const totalScore = verdict.score;
    setIsSharing(true);

    try {
      const res = await fetch("/api/community/public", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          excuse: submittedExcuse,
          scenario,
          totalScore,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to share your excuse.");
      }

      setToast({ message: "Excuse shared successfully!", success: true });
      setIsPublished(true);
    } catch (error) {
      console.error(error);
      setToast({
        message:
          error instanceof Error ? error.message : "Unable to share excuse.",
        success: false,
      });
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <main className="flex flex-col items-center max-w-5xl w-full min-h-screen text-primary gap-10">
      <HeroSection
        user_id={userId}
        username={username}
        avatar={avatar}
        logedIn={logedIn}
      />

      <SituationPanel
        startError={startError}
        scenario={scenario}
        excuse={excuse}
        submittedExcuse={submittedExcuse}
        loading={loading}
        onChange={setExcuse}
        onSubmit={handleSubmit}
        verdict={verdict}
        onReset={handleReset}
        onShare={handleShare}
        isSharing={isSharing}
        isPublished={isPublished}
      />

      <CommunityFeed setToast={setToast} />
      <FooterNote />

      {toast && (
        <ToastMessage
          message={toast.message}
          success={toast.success}
          onClose={() => setToast(null)}
        />
      )}
    </main>
  );
}
