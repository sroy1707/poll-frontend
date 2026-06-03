"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import axios from "@/app/lib/axios";
import Confetti from "react-confetti";
import { useWindowSize } from "@uidotdev/usehooks";
export const dynamic = "force-dynamic";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function PollModal({ poll, onClose }: any) {
  const [now, setNow] = useState(new Date());
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [voteSent, setVoteSent] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const { width, height } = useWindowSize();

  const params = useSearchParams();
  const sawan = Number(params.get("userId"));

  console.log({ sawan });

  // const userId = userId; // Replace with actual logged-in user ID
  const start = new Date(poll?.startTime);
  const end = new Date(poll?.endTime);

  const isBeforeStart = now < start;
  const isAfterEnd = now > end;
  const isPollActive = !isBeforeStart && !isAfterEnd;

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isAfterEnd && voteSent && !result) {
      fetchResult();
    }
  }, [isAfterEnd, voteSent]);

  // Reset on poll change
  useEffect(() => {
    setSelectedIndex(null);
    setVoteSent(false);
    setResult(null);
    setError("");
  }, [poll?.id]);

  const handleVote = async (index: number) => {
    if (voteSent || !isPollActive) return;

    const timeTakenInSeconds = Math.floor(
      (new Date().getTime() - new Date(poll?.startTime).getTime()) / 1000,
    );

    setSelectedIndex(index);

    try {
      await axios.post("/votes", {
        userId: sawan,
        pollId: poll?.id,
        selectedOptionIndex: index,
        timeTakenInSeconds,
      });
      setVoteSent(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to submit vote";
      setError(Array.isArray(msg) ? msg.join(", ") : msg);
    }
  };

  const fetchResult = async () => {
    try {
      const res = await axios.get(`/poll/${poll.id}/result`);
      setResult(res.data);
    } catch {
      // Do nothing
    }
  };

  const timeDiff = (target: Date) => {
    const diff = Math.max(0, target.getTime() - now.getTime());
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${m}m ${s}s`;
  };

  return (
    <div style={modalStyle}>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {isBeforeStart ? (
        <p>⏳ Poll starts in: {timeDiff(start)}</p>
      ) : isAfterEnd ? (
        result ? (
          <div>
            {selectedIndex === result.correctAnswer.index && (
              <Confetti width={width || 100} height={height || 100} />
            )}
            <h3>✅ Correct Answer: {result.correctAnswer.text}</h3>
            <p>Total Votes: {result.totalVotes}</p>

            <ul>
              {result.optionStats.map((opt: any, i: number) => {
                const isCorrect = i === result.correctAnswer.index;
                const isUserWrong =
                  selectedIndex === i &&
                  selectedIndex !== result.correctAnswer.index;

                return (
                  <li
                    key={i}
                    style={{
                      backgroundColor: isCorrect
                        ? "#d4edda"
                        : isUserWrong
                          ? "#f8d7da"
                          : "#f8f9fa",
                      border: "1px solid #ccc",
                      padding: "8px",
                      borderRadius: "6px",
                      marginBottom: "6px",
                    }}
                  >
                    <strong>{opt.option}</strong> — {opt.count} votes (
                    {opt.percentage}%)
                    <div
                      style={{
                        height: "8px",
                        background: "#e9ecef",
                        borderRadius: "4px",
                        overflow: "hidden",
                        marginTop: "5px",
                      }}
                    >
                      <div
                        style={{
                          width: `${opt.percentage}%`,
                          backgroundColor: isCorrect ? "#28a745" : "#6c757d",
                          height: "100%",
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>

            {result.correctUsers.length > 0 && (
              <>
                <h4>🏆 Top Correct Users</h4>
                <ul>
                  {result.correctUsers.map((u: any, idx: number) => {
                    const medal =
                      idx === 0
                        ? "🥇"
                        : idx === 1
                          ? "🥈"
                          : idx === 2
                            ? "🥉"
                            : "";
                    return (
                      <li key={idx}>
                        {medal} {u.name} — {u.timeTakenInSeconds}s
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {result.wrongUsers.length > 0 && (
              <>
                <h4>❌ Wrong Users</h4>
                <ul>
                  {result.wrongUsers.map((u: any, idx: number) => (
                    <li key={idx}>
                      {u.name} — {u.timeTakenInSeconds}s
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        ) : (
          <p>⌛ Submitting your vote...</p>
        )
      ) : (
        <>
          <p>🕒 Time left: {timeDiff(end)}</p>
          <h2>{poll?.question}</h2>

          <ul style={{ width: "100%", maxWidth: "400px", margin: "0 auto" }}>
            {poll?.options?.map((opt: string, i: number) => (
              <li key={i} style={{ width: "100%" }}>
                <button
                  onClick={() => handleVote(i)}
                  disabled={voteSent}
                  style={{
                    width: "100%",
                    background: selectedIndex === i ? "#d1e7dd" : "#f8f9fa",
                    padding: "8px 12px",
                    marginBottom: "5px",
                    borderRadius: "5px",
                    cursor: voteSent ? "not-allowed" : "pointer",
                    border:
                      selectedIndex === i
                        ? "2px solid #198754"
                        : "1px solid #ccc",
                  }}
                >
                  {opt}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <button onClick={onClose} style={{ marginTop: "20px" }}>
        Close
      </button>
    </div>
  );
}

const modalStyle = {
  position: "fixed" as const,
  top: "20%",
  left: "30%",
  width: "40%",
  padding: "20px",
  background: "white",
  border: "2px solid black",
  zIndex: 1000,
  borderRadius: "10px",
};
