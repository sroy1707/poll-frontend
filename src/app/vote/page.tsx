/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import PollModal from "./PollModal";
export const dynamic = "force-dynamic";

const Vote = ({ newPoll, onClose }: any) => {
  return <PollModal poll={newPoll} onClose={onClose} />;
};

export default Vote;
