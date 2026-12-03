export default function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 backdrop-base" />
      <div className="backdrop-glow absolute -left-40 top-[6%] h-[34rem] w-[34rem] rounded-full" />
      <div className="absolute inset-0 backdrop-grid-minor" />
      <div className="absolute inset-0 backdrop-grid-major" />
      <div className="absolute inset-0 backdrop-vignette" />
    </div>
  );
}
