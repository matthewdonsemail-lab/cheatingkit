// The logo's mark: a box with a gap in its wall, and the block that marks the hole. The files are in cyber/logo.
export default function CyberMark() {
  return (
    <svg className="cyber-mark" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d="M0 0h12v4h-2V2H2v8h8V8h2v4H0z" />
      <path fill="var(--accent)" d="M8 4h4v4H8z" />
    </svg>
  )
}
