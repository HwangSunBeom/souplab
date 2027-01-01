import Link from "next/link";

export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="text-accent"
    >
      <path
        d="M3 22h34a17.4 17.4 0 0 1-11.7 13.6v1.1c0 .7-.5 1.3-1.3 1.3h-8c-.8 0-1.3-.6-1.3-1.3v-1.1A17.4 17.4 0 0 1 3 22Z"
        fill="currentColor"
      />
      <g stroke="currentColor" strokeLinecap="round" strokeWidth="3.1">
        <path d="M2.5 21.8h35M29 21l7.5-10M10.5 16c1.9-4.8-4.1-5.2-1.4-10M27.2 15c1.5-3.3-1.2-4.4-.8-6.4" />
        <path d="M15 6.7c.5-5 8.3-5.4 8.3.2 0 3-4.4 3-4.4 6" />
      </g>
      <circle cx="18.9" cy="17" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center gap-2 text-[21px] font-extrabold tracking-[-0.055em] md:text-[23px]"
    >
      <Mark />
      수프연구소
    </Link>
  );
}
