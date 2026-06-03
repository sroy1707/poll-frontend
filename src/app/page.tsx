"use client";
import { Suspense, useEffect, useState } from "react";
import socket from "./lib/socket";
import Vote from "./vote/page";
export const dynamic = "force-dynamic";

export default function HomePage() {
  const [newPoll, setNewPoll] = useState(null);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("✅ Connected to socket");
    });

    socket.on("poll-created", (poll) => {
      console.log("📡 Received poll-created:", poll);
      setNewPoll(poll);
    });

    return () => {
      socket.off("connect");
      socket.off("poll-created");
    };
  }, []);

  return (
    <Suspense>
      {newPoll && <Vote poll={newPoll} onClose={() => setNewPoll(null)} />}
    </Suspense>
  );
}
