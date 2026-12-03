import React from "react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="pagewrap">
      <div className="pagehero">
        <div className="wrap">
          <div className="kicker">404</div>
          <h1>Page not found</h1>
          <p>Find your way back to the TextRank toolkit.</p>
        </div>
      </div>
      <div className="pagebody">
        <div className="panel">
          <Link className="btn" href="/">
            Go home →
          </Link>
        </div>
      </div>
    </main>
  );
}
