"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TOOLS } from "@/lib/content";
import type { ToolIndex } from "@/lib/types";
import { WorkspaceTool } from "./WorkspaceTool";
import { Reveal } from "./MotionPrimitives";

export function ToolPageView({ toolIndex }: { toolIndex: ToolIndex }) {
  const tool = TOOLS[toolIndex];
  const kicker =
    toolIndex < 2 ? "AI WRITING TOOLS" : "SEO ANALYSIS TOOLS";

  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <motion.div
            className="kicker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {kicker}
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
          >
            {tool.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            {tool.description}
          </motion.p>
        </div>
      </div>

      <div className="pagebody">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <WorkspaceTool defaultTool={toolIndex} lockTool />
        </motion.div>

        <Reveal>
          <div className="panel">
            <h2>Get more from {tool.name}</h2>
            <p>{tool.guideSummary}</p>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <Link className="inline" href="/history">
                View report history →
              </Link>
              <Link className="inline" href="/dashboard">
                Open workspace dashboard →
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
