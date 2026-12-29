// Arrows made of blocks, like the landing's pixel marks. out: the arrow points up and right, off the page.
const arrows = {
  in: ['...#....', '....#...', '.....#..', '########', '.....#..', '....#...', '...#....', '........'],
  out: ['.....###', '.......#', '.......#', '......#.', '.....#..', '....#...', '...#....', '..#.....'],
}

export function Arrow({ out = false }) {
  const rows = arrows[out ? 'out' : 'in']
  return (
    <svg className="arrow" width="16" height="16" viewBox="0 0 8 8" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
      {rows.flatMap((row, y) => [...row].map((cell, x) => cell === '#' && <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" />))}
    </svg>
  )
}

export default function Button({ href, children, tone = 'solid', arrow = false }) {
  return <a className={`button button-${tone}`} href={href}>{children}{arrow && <Arrow />}</a>
}
