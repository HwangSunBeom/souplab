export default function AdSlot() {
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <aside
      aria-label="광고 미리보기"
      className="mx-auto my-8 flex min-h-[90px] w-full max-w-[728px] items-center justify-center rounded-xl border border-dashed border-soft px-2 text-center text-xs text-soft"
    >
      Google AdSense 영역 (권장 사이즈&nbsp;<span className="hidden md:inline">728 × 90</span>
      <span className="md:hidden">320 × 100</span>)
    </aside>
  );
}
