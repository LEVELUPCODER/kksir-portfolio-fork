"use client";
import React from "react";
import { ExternalLink } from "lucide-react";

const MVI_LAB_URL = "https://mvilab.in/";

// Designations come from the admin dashboard. Wherever they mention
// "MVI LAB" (any capitalisation or spacing), link those words to the lab's
// website; the rest of the text is shown as written.
function withLabLink(text) {
  return text.split(/(MVI\s*LAB)/i).map((part, index) =>
    index % 2 === 1 ? (
      <a
        key={index}
        href={MVI_LAB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-white underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white focus:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-white/70"
      >
        {part}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    ) : (
      part
    )
  );
}

export default function Header({ user }) {
  const nameFont = user.nameFont || 'Merriweather';

  return (
    <header className="bg-gradient-to-r from-[#064A6E] to-[#0891B2] text-white px-6 py-6 shadow-md transition-colors">
      <div className="max-w-screen-xl mx-auto">
        <h1
          className="text-3xl sm:text-4xl font-bold mb-3"
          style={{
            fontFamily: `${nameFont}, serif`
          }}
        >
          {user.name}
        </h1>
        {/* Lines left empty in the dashboard are not shown. */}
        <div className="space-y-1.5">
          {user.designation1 && (
            <p className="text-base sm:text-lg font-medium">
              {withLabLink(user.designation1)}
            </p>
          )}
          {user.designation2 && (
            <p className="text-sm sm:text-base text-white/90">
              {withLabLink(user.designation2)}
            </p>
          )}
          {user.designation3 && (
            <p className="text-sm text-white/80">
              {withLabLink(user.designation3)}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
