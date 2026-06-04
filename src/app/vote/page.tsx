/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { Suspense } from "react";
import PollModal from "./PollModal";
export const dynamic = "force-dynamic";

const Vote = ({ newPoll, onClose }: any) => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PollModal poll={newPoll} onClose={onClose} />
    </Suspense>
  );
};

export default Vote;
