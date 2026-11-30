/**
 * The hero background: layered ranges receding into mist, and a train crossing
 * the bottom of them.
 *
 * Flat vector, four layers, and the rules are the reference's rather than
 * nature's:
 *
 *  - Broad lazy S-curves, two or three crests across the whole width. Not
 *    peaks. An earlier version put nine summits in and it read as a chart.
 *  - Depth comes from overlap and from four steps of opacity in one pale blue,
 *    not from hue or from shading. Anything stronger and the hills stop being
 *    background.
 *  - Four layers, not six. Each one has to be separable at a glance; past four
 *    the steps get too small to tell apart and it goes back to being a smear.
 *  - Almost-flat fills. A whisper of gradient inside each band, no more —
 *    strong gradients turn a clean vector hill into an airbrush.
 *
 * Nothing else is in the sky. No sun, no clouds, no birds — every object added
 * to it pulled the scene toward illustration, and a hero has to carry a
 * headline rather than compete with one.
 *
 * Composition, in order of dominance: a large empty sky, then low hills, then
 * the train. The hills earn about a third of the height and no more — an
 * earlier version had them rising to half, where they reached the buttons and
 * started competing with the type they are supposed to sit behind.
 *
 * One honest limit: the train is a seven-car asset at roughly 14.5:1, so at the
 * 70%-of-width this composition wants it can only ever be about 9% of the
 * height. Getting it to 20% would mean drawing it more than twice the width of
 * the window and cropping both ends off. Width is the lever that is actually
 * available, so it is turned up as far as it goes before the ends run out of
 * breathing room.
 *
 * Drawn in code rather than exported: sharp at any size, no bytes on a slow
 * connection, and it stops completely for anyone with reduced motion on.
 */
export function HeroScene() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Sky: flat pale blue, clearing to white by 54% where the headline sits,
          so the type never fights a gradient for contrast. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#C3E4F6_0%,#D9EEF9_20%,#EFF8FC_38%,#FFFFFF_54%)]" />

      {/* Warm light crossing the top of the sky.
          The one warm note in an otherwise cool scene, and the only thing in
          the sky at all. Wide, very low contrast and very slow — at this size
          and opacity it reads as light rather than as an object, which is the
          difference between weather and a drawn sun. It sits in the top fifth,
          clear of the headline. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[22%] overflow-hidden">
        <div
          className="r-cloud absolute inset-y-0 w-[46%] will-change-transform"
          style={{
            background:
              'radial-gradient(60% 100% at 50% 40%, rgba(252,204,12,0.16) 0%, rgba(252,204,12,0) 70%)',
            animationDuration: '150s',
          }}
        />
        <div
          className="r-cloud absolute inset-y-0 w-[34%] will-change-transform"
          style={{
            background:
              'radial-gradient(60% 100% at 50% 40%, rgba(255,214,64,0.12) 0%, rgba(255,214,64,0) 70%)',
            animationDuration: '210s',
            animationDelay: '-90s',
          }}
        />
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[33%] sm:h-[31%]">
        <Range className="bottom-[30%] h-[82%]" fill="#C0D8F0" opacity={0.4} d={RANGE_1} />
        <Range className="bottom-[27%] h-[66%]" fill="#B4CFEE" opacity={0.5} d={RANGE_2} />
        <Range className="bottom-[24%] h-[50%]" fill="#A6C6EB" opacity={0.55} d={RANGE_3} />
        <Range className="bottom-[22%] h-[36%]" fill="#9ABFE8" opacity={0.6} d={RANGE_4} />

        {/* Ground: the palest step, carrying the track. */}
        <div className="absolute inset-x-0 bottom-0 h-[26%] bg-[#EAF2FB]" />

        {/* Track: thinner than it was, and de-greened with everything else. It
            is the floor the train stands on, not a feature. */}
        <div className="absolute inset-x-0 bottom-[13%] h-[6%] bg-[#A9BCD0]/35" />
        <Sleepers />
        <div className="absolute inset-x-0 bottom-[19%] h-[2px] rounded-full bg-[#5A6E85]/70" />

        <div className="absolute inset-x-0 bottom-[19%]">
          <div className="r-travel w-max will-change-transform">
            <Train />
          </div>
        </div>
      </div>

      {/* Softens the join into the section below. */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(180deg,transparent_0%,rgba(255,255,255,0.9)_100%)]" />
    </div>
  )
}

/* -------------------------------------------------------------------------- */

/**
 * A smooth curve through a set of summits, rather than a polyline between them.
 *
 * Catmull-Rom converted to cubic Béziers: the curve passes exactly through
 * every summit, so a skyline is its list of points and nothing else.
 */
function ridgeThrough(points: Array<[number, number]>, floor: number) {
  const p = [points[0], ...points, points[points.length - 1]]
  let d = `M${points[0][0]},${floor} L${points[0][0]},${points[0][1]}`
  for (let i = 1; i < p.length - 2; i++) {
    const [x0, y0] = p[i - 1]
    const [x1, y1] = p[i]
    const [x2, y2] = p[i + 1]
    const [x3, y3] = p[i + 2]
    const c1x = x1 + (x2 - x0) / 6
    const c1y = y1 + (y2 - y0) / 6
    const c2x = x2 - (x3 - x1) / 6
    const c2y = y2 - (y3 - y1) / 6
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${x2},${y2}`
  }
  return `${d} L${points[points.length - 1][0]},${floor} Z`
}

/**
 * Four skylines, back to front.
 *
 * Two or three crests each, and the crests of one layer sit in the troughs of
 * the next so no two edges run parallel — parallel edges are what make stacked
 * bands read as one striped shape instead of as overlapping hills.
 *
 * Both ends of every band sit at the same height, so it tiles invisibly.
 */
const RANGE_1 = ridgeThrough(
  [[0, 116], [260, 62], [560, 118], [880, 54], [1200, 116]],
  200,
)
const RANGE_2 = ridgeThrough(
  [[0, 140], [180, 150], [430, 88], [720, 146], [1000, 96], [1200, 132]],
  200,
)
const RANGE_3 = ridgeThrough(
  [[0, 150], [300, 122], [640, 158], [960, 126], [1200, 150]],
  200,
)
const RANGE_4 = ridgeThrough(
  [[0, 168], [340, 148], [700, 172], [1040, 150], [1200, 164]],
  200,
)

/**
 * One range: a flat pale-blue silhouette at low opacity.
 *
 * Flat, not gradient-filled. Depth comes from four nearly identical blues at
 * rising opacity, stacked — which is enough to read as layers and quiet enough
 * that the eye goes to the train and the type instead. The gradients this
 * replaced were doing the opposite: they gave the hills shading, and shading is
 * what makes a background element look like a subject.
 *
 * Blue, not green. The whole scene sits inside the brand palette now; a green
 * landscape under a blue product was the only thing on the page not made of
 * ReSeat's own colours.
 */
function Range({
  className,
  fill,
  opacity,
  d,
}: {
  className: string
  fill: string
  opacity: number
  d: string
}) {
  return (
    <div className={`absolute inset-x-0 ${className}`}>
      <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="h-full w-full">
        <path fill={fill} fillOpacity={opacity} d={d} />
      </svg>
    </div>
  )
}

function Sleepers() {
  return (
    <div className="absolute inset-x-0 bottom-[15%] h-[4%]">
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="h-full w-full">
        {Array.from({ length: 44 }, (_, i) => i * 27).map((x) => (
          <rect key={x} x={x} y={0} width="13" height="40" rx="2" fill="#7E90A6" opacity="0.32" />
        ))}
      </svg>
    </div>
  )
}

/**
 * The train.
 *
 * A brand asset rather than code: the livery — white body, blue upper band,
 * yellow waistline, the R roundel on the nose — is part of the identity, and
 * identity belongs in a file the designer owns, not in path data only this
 * component understands.
 *
 * WebP with alpha, 1600px wide for 2× displays, ~68 KB. It carries its own
 * transparency, so it sits over the ranges with no plate behind it.
 *
 * The image is cropped tight to the train, wheels flush with the bottom edge,
 * so the parent can put its bottom on the rail and the wheels land on it.
 */
function Train() {
  return (
    <img
      src="/art/hero-train.webp"
      alt=""
      aria-hidden="true"
      decoding="async"
      fetchPriority="high"
      className="block h-auto w-[clamp(720px,80vw,1320px)] max-w-none"
      style={{ filter: 'drop-shadow(0 10px 16px rgba(23,23,43,0.12))' }}
    />
  )
}
