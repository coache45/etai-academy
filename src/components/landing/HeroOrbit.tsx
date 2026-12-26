import Starfield from '@/components/landing/Starfield'
import { BriefcaseIcon, HeartIcon, PhoneIcon, RobotIcon } from '@/components/landing/LineArt'

/**
 * Hero visual (2026-12-02): a slow star drift behind an orbit carrying the four
 * kinds of learner: briefcase (business), robot (kids), heart (couples),
 * phone (everyday). The orbit is pure CSS (one 89s turn; icons counter-rotate so
 * they stay upright). Under prefers-reduced-motion everything renders still.
 */
const ICONS = [
  { Icon: BriefcaseIcon, pos: 'left-1/2 top-0', label: 'business' },
  { Icon: HeartIcon, pos: 'left-full top-1/2', label: 'couples' },
  { Icon: RobotIcon, pos: 'left-1/2 top-full', label: 'kids' },
  { Icon: PhoneIcon, pos: 'left-0 top-1/2', label: 'everyday' },
]

export default function HeroOrbit() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[377px]" data-motion="orbit" aria-hidden="true">
      {/* stars fill a slightly larger field than the orbit */}
      <div className="absolute -inset-fib-34 overflow-hidden">
        <Starfield />
      </div>

      {/* faint halo */}
      <div className="absolute inset-[19%] rounded-full bg-[radial-gradient(circle,rgba(0,240,255,0.22)_0%,rgba(0,240,255,0)_70%)]" />

      {/* rings */}
      <svg viewBox="0 0 100 100" fill="none" className="absolute inset-0 h-full w-full text-ea-cyan">
        <circle cx="50" cy="50" r="38.2" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.4" />
        <circle cx="50" cy="50" r="23.6" stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.3" strokeDasharray="1 2" />
        <circle cx="50" cy="50" r="48" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.3" />
      </svg>

      {/* core: the ET AI planet, in cyan */}
      <div className="absolute inset-[38.2%] flex items-center justify-center">
        <svg viewBox="0 0 24 24" fill="none" className="ea-core h-full w-full text-ea-cyan">
          <circle cx="12" cy="12" r="5.5" fill="currentColor" fillOpacity="0.9" />
          <ellipse cx="12" cy="12" rx="11" ry="4.4" stroke="currentColor" strokeWidth="1" transform="rotate(-22 12 12)" />
        </svg>
      </div>

      {/* orbit: the ring sits at 38.2% of the box (r = 38.2 in the 100-unit rings above) */}
      <div className="absolute inset-[11.8%]">
        <div className="ea-orbit absolute inset-0 motion-reduce:animate-none">
          {ICONS.map(({ Icon, pos, label }) => (
            <div key={label} className={`absolute ${pos} -translate-x-1/2 -translate-y-1/2`}>
              <div className="ea-orbit-counter motion-reduce:animate-none">
                <div className="h-fib-55 w-fib-55 rounded-full border border-ea-cyan/60 bg-black p-[14px] text-ea-cyan shadow-[0_0_21px_rgba(0,240,255,0.35)] sm:h-[68px] sm:w-[68px] sm:p-[18px]">
                  <Icon />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
