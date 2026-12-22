import Link from "next/link";
import { relativeTime } from "@/lib/format";
import type { RecordEntry } from "@/lib/data";

const CheckMark = ({ size = 18, color = "#FF5A3C" }: { size?: number; color?: string }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={(size * 28) / 34}
    viewBox="0 0 34 28"
    style={{ flexShrink: 0 }}
  >
    <path
      d="M3 15C7 16 10 20 12 25C16 14 23 6 32 3"
      fill="none"
      stroke={color}
      strokeWidth="5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function EmptyState() {
  return (
    <div className="card mx-auto flex max-w-[560px] flex-col items-center px-6 py-14 text-center sm:px-10 sm:py-16">
      <h2 className="mb-3 text-[26px] leading-tight sm:text-[28px]">Nothing signed off yet</h2>
      <p className="max-w-[38ch] text-[14px] leading-relaxed text-muted sm:text-[15px]">
        Once a client approves a post or deliverable, it shows up here with
        who signed off and when.
      </p>
    </div>
  );
}

export function RecordPage({ entries }: { entries: RecordEntry[] }) {
  return (
    <>
      <div className="mb-2">
        <h1 className="text-[28px] sm:text-[32px]">Record</h1>
        <p className="mt-1.5 text-[14px] text-muted">
          Who said yes, to which version, and when. Current state — not a
          full history of every change.
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="mt-8">
          <EmptyState />
        </div>
      ) : (
        <div className="card mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b-hairline border-line text-left text-[13px] text-muted">
                <th className="px-5 py-3.5 font-medium">Signed off</th>
                <th className="px-3 py-3.5 font-medium">Client</th>
                <th className="px-3 py-3.5 font-medium">Version</th>
                <th className="px-5 py-3.5 font-medium">When</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, i) => (
                <tr
                  key={entry.id}
                  className={i < entries.length - 1 ? "border-b-hairline border-[#f0eeea]" : ""}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2.5">
                      <CheckMark size={16} />
                      <div className="min-w-0">
                        <div className="truncate text-[14.5px] font-medium text-ink">
                          {entry.postTitle}
                        </div>
                        <div className="text-[12.5px] text-muted">{entry.reviewerName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-[14px] text-ink">
                    <Link href={`/dashboard/clients/${entry.clientId}`} className="hover:underline">
                      {entry.clientName}
                    </Link>
                  </td>
                  <td className="px-3 py-4 text-[14px] text-muted">v{entry.versionNumber}</td>
                  <td className="px-5 py-4 text-[14px] text-muted">{relativeTime(entry.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
