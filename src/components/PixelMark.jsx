// Small marks made of blocks, like the landing's drawings.
const shapes = {
  tick: ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'], // the one on the landing's shield
  spin: ['##.##', '#...#', '.....', '#...#', '##.##'],
  dash: ['#####'],
}
// The spinner's blocks light up in turn, clockwise from the top left.
const TURN = ['0,0', '1,0', '3,0', '4,0', '4,1', '4,3', '4,4', '3,4', '1,4', '0,4', '0,3', '0,1']

export default function PixelMark({ shape }) {
  const rows = shapes[shape]
  return (
    <svg className={`pixels is-${shape}`} viewBox={`0 0 ${rows[0].length} ${rows.length}`} shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
      {rows.flatMap((row, y) => [...row].map((cell, x) => cell === '#' && (
        <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" style={shape === 'spin' ? { animationDelay: `${TURN.indexOf(`${x},${y}`) * 0.08 - 0.96}s` } : undefined} />
      )))}
    </svg>
  )
}
