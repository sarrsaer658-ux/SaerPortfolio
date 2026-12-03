import type { ProjectLinkType } from "@/lib/portfolio-types";

export function ProjectLinkIcon({ type, size = 22 }: { type: ProjectLinkType; size?: number }) {
  if (type === "figma") {
    return (
      <svg aria-hidden="true" className="project-link-glyph project-link-icon-figma" width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="7" y="2" width="5" height="5" rx="2.5" fill="#F24E1E" />
        <rect x="12" y="2" width="5" height="5" rx="2.5" fill="#FF7262" />
        <rect x="7" y="7" width="5" height="5" rx="2.5" fill="#A259FF" />
        <circle cx="14.5" cy="9.5" r="2.5" fill="#1ABCFE" />
        <path d="M7 14.5A2.5 2.5 0 0 1 9.5 12H12v5H9.5A2.5 2.5 0 0 1 7 14.5Z" fill="#0ACF83" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className="project-link-glyph" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {type === "website" && <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>}
      {type === "prototype" && <><circle cx="5" cy="12" r="2.2" /><circle cx="19" cy="6" r="2.2" /><circle cx="19" cy="18" r="2.2" /><path d="M7.2 11.2 16.8 6.8M7.2 12.8l9.6 4.4" /></>}
      {type === "github" && <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></>}
      {type === "drive" && <><path d="m8.4 4.5-6 10.2 3.2 5.1 6-10.1-3.2-5.2Z" /><path d="M8.4 4.5h6.1l7.1 12.1h-6.1L8.4 4.5Z" /><path d="M5.6 19.8h12.1l3.9-3.2H9.5l-3.9 3.2Z" /></>}
      {type === "other" && <><path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7" /><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 19.2l1.7-1.7" /></>}
    </svg>
  );
}
