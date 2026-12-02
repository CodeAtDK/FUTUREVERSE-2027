export function CyberBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      <div className="fv-grid-bg absolute inset-0 opacity-85" />
      <div className="fv-horizon-grid absolute inset-x-[-20%] top-[42%] h-[65vh] opacity-40" />
      <div className="animate-aurora absolute -top-32 -left-24 h-80 w-80 rounded-full bg-[#9b5cff]/30 blur-[100px] sm:h-[30rem] sm:w-[30rem]" />
      <div className="animate-aurora absolute top-1/5 -right-28 h-72 w-72 rounded-full bg-[#22d3ee]/24 blur-[96px] sm:h-96 sm:w-96" />
      <div className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-[#ec4899]/16 blur-[110px]" />
    </div>
  );
}
