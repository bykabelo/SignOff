"use client";

import { useState } from "react";
import Link from "next/link";
import "@/app/landing.css";
import { PLANS } from "@/lib/plans";

/*
 * Marketing homepage. Per the "Signoff redesign" design canvas: navy ink,
 * soft sky-blue gradients, white cards, and the coral checkmark as the
 * brand's one recurring motif.
 *
 * Illustration placeholders stand in for client work — this is marketing
 * copy about a product, not a page that owes anyone real data.
 */

/* ── Icons ───────────────────────────────────────────────── */

function CheckMark({ size = 20, color = "#FF5A3C" }: { size?: number; color?: string }) {
  return (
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
}

function Clouds({ opacity = 1 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1176 420"
      preserveAspectRatio="xMidYMax slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity }}
    >
      <g filter="blur(14px)" fill="#FFFFFF" opacity="0.85">
        <ellipse cx="180" cy="400" rx="260" ry="44" />
        <ellipse cx="960" cy="410" rx="320" ry="50" />
        <ellipse cx="1040" cy="365" rx="110" ry="50" />
      </g>
    </svg>
  );
}

const PlusMinusIcon = ({ open }: { open: boolean }) => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 18 18"
    className="faq-plus"
    style={{ transform: open ? "rotate(45deg)" : "none", transition: "transform .2s" }}
  >
    <path d="M9 2V16M2 9H16" stroke="#0B2340" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/* ── A fake post, drawn, never photographed ─────────────── */

function IllustratedPost({
  tint,
  shape,
  className = "",
}: {
  tint: string;
  shape?: "flower" | "box" | "ribbon";
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center overflow-hidden rounded-[20px] ${className}`}
      style={{ background: tint }}
    >
      {shape === "flower" ? (
        <svg width="46%" height="46%" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="8" fill="#fff" opacity="0.9" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="16"
              rx="8"
              ry="14"
              fill="#fff"
              opacity="0.7"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
        </svg>
      ) : shape === "box" ? (
        <svg width="40%" height="40%" viewBox="0 0 64 64" fill="none">
          <rect x="10" y="22" width="44" height="32" rx="3" fill="#fff" opacity="0.9" />
          <path d="M10 22L32 10L54 22" stroke="#fff" strokeWidth="3" fill="none" opacity="0.9" />
        </svg>
      ) : (
        <svg width="40%" height="40%" viewBox="0 0 64 64" fill="none">
          <rect x="14" y="14" width="36" height="36" rx="6" fill="#fff" opacity="0.9" />
          <path d="M14 30H50" stroke={tint} strokeWidth="3" />
        </svg>
      )}
    </div>
  );
}

/* ── Interactive hero demo ───────────────────────────────── */

type ReviewState = "waiting" | "approved" | "noting";

function HeroDemo() {
  const [review, setReview] = useState<ReviewState>("waiting");
  const approved = review === "approved";

  return (
    <section
      aria-label="Try a client review"
      className="w-full max-w-[390px] rounded-[32px] bg-white p-3.5"
      style={{ boxShadow: "0 2px 4px rgba(11,35,64,.08), 0 30px 60px -18px rgba(16,62,120,.45)" }}
    >
      <div className="flex items-center justify-between gap-3 px-2 pb-3.5 pt-1.5">
        <span className="text-[17px] font-semibold">Tulip week, post 1</span>
        <span className="text-[15px] text-[#44597A]">Mon 9 am</span>
      </div>

      <div className="relative">
        <IllustratedPost tint="#F7C948" shape="flower" className="aspect-square w-full" />
        {approved ? (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[20px]"
            style={{ background: "rgba(255,90,60,0.22)", animation: "fadeIn .3s ease" }}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF5A3C]">
              <CheckMark size={28} color="#fff" />
            </div>
          </div>
        ) : null}
      </div>

      <p className="mt-3.5 px-2 text-[16px] leading-[1.45]">
        Tulips are in. Order by Wednesday and they&rsquo;re on your table by the weekend.
      </p>

      {review === "waiting" ? (
        <>
          <div className="mt-4 flex gap-2.5">
            <button
              type="button"
              className="press min-h-[56px] flex-1 rounded-[18px] border-0 bg-[#FF5A3C] text-[18px] font-semibold text-[#0B2340]"
              onClick={() => setReview("approved")}
            >
              Approve
            </button>
            <button
              type="button"
              className="press min-h-[56px] flex-1 rounded-[18px] border-0 bg-[#E6F1FD] text-[18px] font-semibold text-[#0B2340]"
              onClick={() => setReview("noting")}
            >
              Leave a note
            </button>
          </div>
          <p className="mb-1.5 mt-3 px-2 text-[15px] text-[#44597A]">
            This is what your client sees. Go on, approve it.
          </p>
        </>
      ) : null}

      {approved ? (
        <>
          <div
            role="status"
            className="mt-4 flex min-h-[56px] items-center gap-3 rounded-[18px] px-4 font-semibold"
            style={{ background: "#FFE7E1" }}
          >
            <CheckMark />
            Signed off
          </div>
          <div className="mx-2 mb-1.5 mt-1 flex items-center justify-between text-[15px] text-[#44597A]">
            <span>That&rsquo;s the whole job.</span>
            <button
              type="button"
              className="font-semibold text-[#1B5FC4]"
              onClick={() => setReview("waiting")}
            >
              Undo
            </button>
          </div>
        </>
      ) : null}

      {review === "noting" ? (
        <>
          <div className="mt-4">
            <label htmlFor="demo-note" className="mb-1.5 block px-2 text-[15px] font-semibold">
              What should change?
            </label>
            <textarea
              id="demo-note"
              rows={2}
              placeholder="Can we say Friday instead?"
              className="block w-full resize-none rounded-[16px] border-2 border-[#A9CDF3] p-3.5 text-[16px] text-[#0B2340] outline-none"
            />
          </div>
          <button
            type="button"
            className="press mt-2.5 min-h-[52px] w-full rounded-[18px] border-0 bg-[#0B2340] text-[17px] font-semibold text-white"
            onClick={() => setReview("waiting")}
          >
            Send note
          </button>
        </>
      ) : null}
    </section>
  );
}

/* ── FAQ ─────────────────────────────────────────────────── */

function FaqItem({
  question,
  answer,
  defaultOpen,
}: {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <details
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
      className="border-t border-[#DCE6F2]"
    >
      <summary className="flex cursor-pointer items-center justify-between gap-5 py-5 text-[19px] font-medium">
        {question}
        <PlusMinusIcon open={open} />
      </summary>
      <p className="m-0 mb-[22px] mr-10 text-[#566A87]">{answer}</p>
    </details>
  );
}

/* ── Feature section shell ───────────────────────────────── */

function FeatureSection({
  heading,
  subhead,
  gradient,
  shadow,
  children,
}: {
  heading: string;
  subhead: string;
  gradient: string;
  shadow: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2
        className="m-0 text-balance"
        style={{ fontSize: "clamp(27px, 2.5vw, 34px)", lineHeight: 1.12, letterSpacing: "-0.025em" }}
      >
        {heading}
      </h2>
      <p className="mb-6 mt-1.5 text-balance text-[clamp(18px,1.6vw,21px)] leading-[1.4] text-[#566A87]">
        {subhead}
      </p>
      <div
        className="relative flex min-h-[460px] items-center justify-center overflow-hidden rounded-[36px] p-[clamp(18px,3vw,44px)]"
        style={{ background: gradient, boxShadow: shadow }}
      >
        <Clouds opacity={0.8} />
        <div className="relative w-full">{children}</div>
      </div>
    </section>
  );
}

/* ── Page ────────────────────────────────────────────────── */

export function LandingPage() {
  const planList = (["free", "solo", "studio"] as const).map((key) => ({
    key,
    ...PLANS[key],
  }));

  return (
    <div
      className="landing overflow-hidden text-[18px] leading-[1.5]"
      style={{ color: "#0B2340" }}
    >
      {/* ── Header / hero ──────────────────────────────── */}
      <header
        className="relative"
        style={{
          background:
            "linear-gradient(180deg, #4F9DF2 0%, #7DBBF8 48%, #D3E8FE 84%, #F8FAFD 100%)",
        }}
      >
        <Clouds />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[130px]"
          style={{ background: "linear-gradient(180deg, rgba(248,250,253,0), #F8FAFD 85%)" }}
        />

        <nav
          aria-label="Main"
          className="relative mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-6 py-6 sm:px-8"
        >
          <a
            href="#top"
            className="plain-link flex items-center gap-2.5 text-[26px] font-bold tracking-[-0.02em]"
            style={{ fontFamily: "'Funnel Display', sans-serif" }}
          >
            <CheckMark size={30} />
            Signoff
          </a>
          <div className="navlinks flex gap-8 text-[17px] font-medium">
            <a href="#work" className="plain-link">
              The product
            </a>
            <a href="#record" className="plain-link">
              The record
            </a>
            <a href="#pricing" className="plain-link">
              Pricing
            </a>
          </div>
          <div className="flex items-center gap-5 text-[17px] font-semibold">
            <Link href="/login" className="navlinks plain-link">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="press whitespace-nowrap rounded-[14px] bg-[#0B2340] px-5 py-3 text-white"
            >
              Start free
            </Link>
          </div>
        </nav>

        <div
          id="top"
          className="relative mx-auto flex max-w-[1240px] flex-wrap items-start justify-between gap-14 px-6 pb-[120px] pt-14 sm:px-8"
        >
          <div className="min-w-0 max-w-[660px] flex-[1_1_480px] pt-10">
            <h1
              className="m-0"
              style={{
                fontSize: "clamp(44px, 5.3vw, 76px)",
                lineHeight: 1,
                letterSpacing: "-0.035em",
              }}
            >
              Stop chasing clients for a yes.
            </h1>
            <p className="mt-7 max-w-[470px] text-[21px] leading-[1.45]">
              Send one link. Your client opens it on their phone, approves or
              leaves a note, and you have it in writing. They never make an
              account.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href="/signup"
                className="press rounded-2xl bg-[#0B2340] px-7 py-[17px] text-[19px] font-semibold text-white"
              >
                Start free
              </Link>
              <span className="text-[16px]">Free for one client. No card.</span>
            </div>
          </div>

          <div className="flex-[0_1_390px]">
            <HeroDemo />
          </div>
        </div>
      </header>

      <main>
        {/* ── Send the week ──────────────────────────── */}
        <section id="work" className="mx-auto max-w-[1240px] px-6 pt-16 sm:px-8">
          <h2
            className="m-0 text-balance"
            style={{ fontSize: "clamp(27px, 2.5vw, 34px)", lineHeight: 1.12, letterSpacing: "-0.025em" }}
          >
            Send the whole week at once.
          </h2>
          <p className="mb-6 mt-1.5 text-balance text-[clamp(18px,1.6vw,21px)] leading-[1.4] text-[#566A87]">
            One link. Your client never makes an account.
          </p>
          <div
            className="relative min-h-[430px] overflow-hidden rounded-[36px] p-[clamp(18px,3vw,44px)]"
            style={{
              background: "linear-gradient(165deg, #A9CEFA 0%, #D9DFF8 48%, #FFE2D2 100%)",
              boxShadow: "0 40px 60px -40px rgba(120,150,220,.55)",
            }}
          >
            <Clouds opacity={0.75} />
            <div className="relative">
              <div className="mb-4.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[22px] font-semibold tracking-[-0.02em]">Tulip week</div>
                  <div className="text-[15px]">Bloom &amp; Co, 5 posts</div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-white py-1.5 pl-4 pr-1.5 text-[15px]">
                  Review link
                  <span className="rounded-[10px] bg-[#0B2340] px-3.5 py-2 font-semibold text-white">
                    Copied
                  </span>
                </div>
              </div>
              <div className="-mx-[clamp(18px,3vw,44px)] flex gap-3.5 overflow-x-auto px-[clamp(18px,3vw,44px)] pb-7">
                {[
                  { day: "Mon, 9 am", caption: "Tulips are in.", status: "Approved", tint: "#F7C948" },
                  { day: "Tue, noon", caption: "Too many daisies? Never.", status: "1 note", tint: "#F2A6B0" },
                  { day: "Wed, 9 am", caption: "You pick the person.", status: "Approved", tint: "#8FBF8A" },
                  { day: "Thu, 5 pm", caption: "New box, same flowers.", status: "Approved", tint: "#C9A978", shape: "box" as const },
                  { day: "Fri, 10 am", caption: "Weekend bunches.", status: "Waiting", tint: "#F7C948" },
                ].map((post) => (
                  <div
                    key={post.day}
                    className="box-border flex-[1_0_172px] rounded-[20px] bg-white p-2.5"
                    style={{ boxShadow: "0 1px 2px rgba(11,35,64,.06), 0 18px 36px -16px rgba(11,35,64,.3)" }}
                  >
                    <IllustratedPost tint={post.tint} shape={post.shape ?? "flower"} className="h-[190px] w-full" />
                    <div className="px-1 pt-2.5">
                      <div className="text-[14px] text-[#566A87]">{post.day}</div>
                      <div className="mt-0.5 min-h-[41px] text-[15px] leading-[1.35]">{post.caption}</div>
                      <div className="mt-2.5 flex items-center gap-1.5 text-[14px] font-semibold">
                        {post.status === "Approved" ? (
                          <>
                            <CheckMark size={18} />
                            Approved
                          </>
                        ) : (
                          <span className={post.status === "Waiting" ? "text-[#566A87]" : ""}>
                            {post.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Notes + versions ───────────────────────── */}
        <div className="mx-auto grid max-w-[1240px] gap-x-8 gap-y-[88px] px-6 pt-[104px] sm:px-8 [grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr))]">
          <FeatureSection
            heading="Notes land on the work."
            subhead={'No more "the second one from the top."'}
            gradient="linear-gradient(200deg, #6FB0F6 0%, #A9D3FC 55%, #E2F1FF 100%)"
            shadow="0 40px 60px -40px rgba(79,157,242,.6)"
          >
            <div
              className="mx-auto flex max-w-[480px] flex-wrap gap-3.5 rounded-[26px] bg-white p-3"
              style={{ boxShadow: "0 1px 2px rgba(11,35,64,.06), 0 18px 36px -16px rgba(11,35,64,.3)" }}
            >
              <div className="relative min-h-[290px] flex-[1_1_170px]">
                <IllustratedPost tint="#F2A6B0" className="absolute inset-0" />
                <span
                  className="absolute left-[58%] top-[40%] flex h-8 w-8 items-center justify-center rounded-[16px_16px_16px_4px] border-2 border-white bg-[#0B2340] text-[15px] font-semibold text-white"
                >
                  1
                </span>
              </div>
              <div className="flex flex-[1_1_210px] flex-col gap-2.5 p-1.5">
                <div className="text-[14px] text-[#566A87]">Tuesday&rsquo;s post</div>
                <div className="max-w-[88%] self-start rounded-2xl bg-[#EDF4FD] px-3.5 py-2.5 text-[15px] leading-[1.4]">
                  <strong className="font-semibold">Maya</strong>
                  <br />
                  Can the pink one be the first thing you see?
                </div>
                <div className="max-w-[88%] self-end rounded-2xl bg-[#0B2340] px-3.5 py-2.5 text-[15px] leading-[1.4] text-white">
                  <strong className="font-semibold">You</strong>
                  <br />
                  Swapped it. Same link.
                </div>
                <div className="mt-auto flex items-center gap-2.5 self-start rounded-[14px] bg-[#FFE7E1] px-3.5 py-2.5 text-[15px] font-semibold">
                  <CheckMark size={20} />
                  Maya signed off
                </div>
              </div>
            </div>
          </FeatureSection>

          <FeatureSection
            heading="Every version stays on file."
            subhead="So does everything they said about it."
            gradient="linear-gradient(200deg, #FFD08A 0%, #FFE3BF 50%, #FFF1E2 100%)"
            shadow="0 40px 60px -40px rgba(245,180,90,.6)"
          >
            <div className="mx-auto flex max-w-[440px] flex-col gap-3.5">
              <div
                className="rounded-[26px] bg-white px-5 pb-2 pt-4.5"
                style={{ boxShadow: "0 1px 2px rgba(11,35,64,.06), 0 18px 36px -16px rgba(11,35,64,.3)" }}
              >
                <div className="flex items-baseline justify-between pb-3">
                  <span className="text-[20px] font-semibold tracking-[-0.02em]">Delivery box</span>
                  <span className="text-[14px] text-[#566A87]">Bloom &amp; Co</span>
                </div>
                {[
                  { v: 3, when: "today", note: "Signed off", done: true },
                  { v: 2, when: "Tuesday", note: "“The label gets lost on the side.”", done: false },
                  { v: 1, when: "last Friday", note: "“Coral, yes. Kraft, no.”", done: false },
                ].map((row) => (
                  <div
                    key={row.v}
                    className="flex items-center gap-3.5 border-t border-[#E3ECF7] py-3"
                  >
                    <IllustratedPost
                      tint="#C9A978"
                      shape="box"
                      className="h-[60px] w-[52px] shrink-0"
                    />
                    <div className="min-w-0 flex-1 text-[15px] leading-[1.4]">
                      <strong className="font-semibold">Version {row.v}</strong>{" "}
                      <span className="text-[#566A87]">{row.when}</span>
                      <br />
                      {row.note}
                    </div>
                    {row.done ? <CheckMark size={20} /> : null}
                  </div>
                ))}
              </div>
              <div
                className="flex items-center justify-between gap-3 rounded-[20px] bg-white px-5 py-3.5 text-[15px] leading-[1.4]"
                style={{ boxShadow: "0 1px 2px rgba(11,35,64,.06), 0 18px 36px -16px rgba(11,35,64,.3)" }}
              >
                <span>
                  <strong className="font-semibold">Final logo files</strong>
                  <br />
                  You asked Maya for these
                </span>
                <span className="whitespace-nowrap rounded-[10px] bg-[#EDF4FD] px-3 py-2 text-[14px] font-semibold">
                  Received
                </span>
              </div>
            </div>
          </FeatureSection>
        </div>

        {/* ── Record ──────────────────────────────────── */}
        <section id="record" className="mx-auto max-w-[1240px] px-6 pt-[104px] sm:px-8">
          <h2
            className="m-0 text-balance"
            style={{ fontSize: "clamp(27px, 2.5vw, 34px)", lineHeight: 1.12, letterSpacing: "-0.025em" }}
          >
            &ldquo;I never approved that&rdquo; has an answer.
          </h2>
          <p className="mb-6 mt-1.5 text-balance text-[clamp(18px,1.6vw,21px)] leading-[1.4] text-[#566A87]">
            Who said yes, to which version, and when.
          </p>
          <div
            className="relative flex min-h-[460px] items-center justify-center overflow-hidden rounded-[36px] p-[clamp(18px,3vw,44px)]"
            style={{
              background: "linear-gradient(170deg, #8FA6EC 0%, #D7A9CF 48%, #FFC9A6 100%)",
              boxShadow: "0 40px 60px -40px rgba(200,130,170,.55)",
            }}
          >
            <div
              className="relative w-full max-w-[920px] overflow-x-auto rounded-[26px] bg-white px-[clamp(16px,2vw,28px)] py-2.5"
              style={{ boxShadow: "0 1px 2px rgba(11,35,64,.06), 0 18px 36px -16px rgba(11,35,64,.3)" }}
            >
              <table className="rec w-full text-[clamp(14px,1.2vw,16px)]">
                <thead>
                  <tr>
                    <th scope="col" className="w-[44%]">
                      Signed off
                    </th>
                    <th scope="col" className="w-[14%]">
                      Version
                    </th>
                    <th scope="col" className="w-[16%]">
                      By
                    </th>
                    <th scope="col" className="w-[26%]">
                      When
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: "Tulip week, Monday", v: 1, by: "Maya", when: "Today, 10:21" },
                    { name: "Delivery box", v: 3, by: "Maya", when: "Today, 10:04" },
                    { name: "Window decal", v: 4, by: "Theo", when: "Today, 9:47" },
                    { name: "Door sign", v: 2, by: "Theo", when: "Today, 9:45" },
                    { name: "March posts, week 1", v: 1, by: "Ana", when: "Yesterday, 16:30" },
                  ].map((row) => (
                    <tr key={row.name}>
                      <th scope="row">
                        <div className="flex items-center gap-3 font-semibold">
                          <CheckMark size={20} />
                          {row.name}
                        </div>
                      </th>
                      <td>{row.v}</td>
                      <td>{row.by}</td>
                      <td>{row.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ── Quote ───────────────────────────────────── */}
        <section className="mx-auto max-w-[1240px] px-6 py-36 sm:px-8">
          <blockquote
            className="mx-auto max-w-[760px] text-balance text-center"
            style={{ fontSize: "clamp(25px, 2.5vw, 34px)", lineHeight: 1.25, letterSpacing: "-0.025em" }}
          >
            We built Signoff because we were tired of chasing clients across
            email, DMs, and Google Docs.
          </blockquote>
          <p className="mt-5 text-center text-[17px] text-[#566A87]">
            Kabelo M., founder, RevHaus Studio
          </p>
        </section>

        {/* ── Pricing ─────────────────────────────────── */}
        <section id="pricing" className="mx-auto max-w-[1240px] px-6 sm:px-8">
          <h2
            className="m-0 text-balance"
            style={{ fontSize: "clamp(27px, 2.5vw, 34px)", lineHeight: 1.12, letterSpacing: "-0.025em" }}
          >
            Pay by how many clients you have.
          </h2>
          <p className="mb-6 mt-1.5 text-balance text-[clamp(18px,1.6vw,21px)] leading-[1.4] text-[#566A87]">
            Start free and move up when you need to.
          </p>
          <div className="flex flex-wrap gap-2 rounded-[36px] bg-[#EBF2FB] p-2">
            {planList.map((plan) => {
              const featured = plan.key === "solo";
              return (
                <div
                  key={plan.key}
                  className={`box-border flex flex-[1_1_270px] flex-col gap-4.5 rounded-[28px] p-8 ${
                    featured ? "bg-white" : "bg-transparent"
                  }`}
                  style={featured ? { boxShadow: "0 24px 50px -28px rgba(40,90,160,.45)" } : undefined}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="m-0 text-[22px] font-semibold tracking-[-0.02em]">
                      {plan.name}
                    </h3>
                    <span className="text-[16px] text-[#566A87]">
                      {Number.isFinite(plan.clientLimit)
                        ? `${plan.clientLimit === 1 ? "1 client" : `Up to ${plan.clientLimit} clients`}`
                        : "Unlimited clients"}
                    </span>
                  </div>
                  <div className="text-[48px] font-semibold leading-none tracking-[-0.035em]">
                    {plan.price}
                    {plan.priceNote !== "forever" ? (
                      <span className="text-[17px] font-medium tracking-normal text-[#566A87]">
                        {" "}
                        a month
                      </span>
                    ) : null}
                  </div>
                  <p className="m-0 flex-grow text-[17px] text-[#566A87]">{plan.blurb}</p>
                  <Link
                    href="/signup"
                    className={`press rounded-[14px] py-3.5 text-center text-[17px] font-semibold no-underline ${
                      featured ? "bg-[#0B2340] text-white" : "bg-[#E3EEFB] text-[#0B2340]"
                    }`}
                  >
                    {plan.key === "free" ? "Start free" : `Choose ${plan.name}`}
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── FAQ ─────────────────────────────────────── */}
        <section className="mx-auto flex max-w-[1240px] flex-wrap gap-x-16 gap-y-6 px-6 pb-24 pt-28 sm:px-8">
          <h2
            className="m-0 flex-[1_1_260px]"
            style={{ fontSize: "clamp(27px, 2.5vw, 34px)", lineHeight: 1.12, letterSpacing: "-0.025em" }}
          >
            Quick answers
          </h2>
          <div className="min-w-0 flex-[2_1_480px] border-b border-[#DCE6F2]">
            <FaqItem
              question="Does my client need an account?"
              answer="No. They open the link and start reviewing."
              defaultOpen
            />
            <FaqItem
              question="What can I send?"
              answer="Social posts with their captions, or design work with every version attached."
            />
            <FaqItem
              question="What happens when they leave a note?"
              answer="You get an email. Their note stays on the exact post or version it's about."
            />
            <FaqItem question="Does it work on a phone?" answer="Yes. The review page is designed for a phone first." />
          </div>
        </section>
      </main>

      {/* ── Footer ──────────────────────────────────── */}
      <footer
        className="relative"
        style={{
          background:
            "linear-gradient(180deg, #F8FAFD 0%, #CFE1F9 18%, #A9B9EE 48%, #EBB4BF 80%, #FFD0AC 100%)",
        }}
      >
        <div className="relative mx-auto max-w-[1240px] px-6 pb-10 pt-[170px] text-center sm:px-8">
          <h2
            className="mx-auto max-w-[900px] text-balance"
            style={{ fontSize: "clamp(42px, 5vw, 72px)", lineHeight: 1, letterSpacing: "-0.035em" }}
          >
            Signed off before you log off.
          </h2>
          <Link
            href="/signup"
            className="press mt-10 inline-block rounded-2xl bg-[#0B2340] px-7 py-[17px] text-[19px] font-semibold text-white"
          >
            Start free
          </Link>
          <div className="mt-[170px] flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-[16px] font-medium">
            <span>© {new Date().getFullYear()} Signoff</span>
            <span className="flex flex-wrap gap-x-7 gap-y-3">
              <a href="#work" className="plain-link">
                The product
              </a>
              <a href="#record" className="plain-link">
                The record
              </a>
              <a href="#pricing" className="plain-link">
                Pricing
              </a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
