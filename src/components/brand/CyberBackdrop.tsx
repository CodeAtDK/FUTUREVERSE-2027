export function CyberBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      <div className="fv-grid-bg absolute inset-0 opacity-85" />
      <div className="animate-aurora absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[#9353ff]/25 blur-[96px] sm:h-[28rem] sm:w-[28rem]" />
      <div className="animate-aurora absolute top-1/4 -right-28 h-72 w-72 rounded-full bg-[#32d2ff]/20 blur-[96px] sm:h-96 sm:w-96" />
      <div className="absolute -bottom-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#c084fc]/15 blur-[110px]" />
    </div>
  );
}
