import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import { secToHm } from '../lib/format'
import { DEFAULT_SETTINGS, type Settings } from '../lib/types'

const SECTIONS = [
  { id: 'overview', title: 'What it does' },
  { id: 'quick-start', title: 'Quick start' },
  { id: 'numbers', title: 'How the numbers work' },
  { id: 'logging', title: 'Logging breaks' },
  { id: 'editing', title: 'Fixing mistakes' },
  { id: 'shifts', title: 'Shifts and midnight' },
  { id: 'data', title: 'Your data and privacy' },
  { id: 'backup', title: 'Backup and new computer' },
  { id: 'settings', title: 'Settings' },
  { id: 'limits', title: 'Limits' },
  { id: 'faq', title: 'FAQ' },
] as const

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-slate-200 pt-6 first:border-0 first:pt-0 dark:border-slate-800">
      <h2 className="mb-3 text-xl font-semibold">
        <a href={`#${id}`} className="group">
          {title}
          <span className="ml-2 text-slate-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>
            #
          </span>
        </a>
      </h2>
      <div className="grid gap-3 leading-relaxed text-slate-700 dark:text-slate-300">{children}</div>
    </section>
  )
}

function Toc() {
  return (
    <ul className="grid gap-0.5 text-sm">
      {SECTIONS.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            className="block rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {s.title}
          </a>
        </li>
      ))}
    </ul>
  )
}

const Kbd = ({ children }: { children: ReactNode }) => (
  <b className="font-semibold text-slate-900 dark:text-white">{children}</b>
)

export function DocsPage({ settings }: { settings: Settings }) {
  useEffect(() => {
    document.title = 'How it works · Break Tracker'
  }, [])

  const target = secToHm(settings.targetActiveSec)
  const paid = settings.paidBudgetSec / 60
  const unpaid = settings.unpaidSec / 60
  const custom =
    settings.targetActiveSec !== DEFAULT_SETTINGS.targetActiveSec ||
    settings.paidBudgetSec !== DEFAULT_SETTINGS.paidBudgetSec ||
    settings.unpaidSec !== DEFAULT_SETTINGS.unpaidSec

  return (
    <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <details className="rounded-xl border border-slate-200 bg-white p-3 lg:hidden dark:border-slate-800 dark:bg-slate-900">
          <summary className="cursor-pointer text-sm font-semibold">On this page</summary>
          <div className="mt-2">
            <Toc />
          </div>
        </details>
        <nav aria-label="On this page" className="hidden lg:block">
          <p className="mb-2 px-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            On this page
          </p>
          <Toc />
        </nav>
      </aside>

      <article className="min-w-0 max-w-3xl">
        <header className="mb-8">
          <h1 className="mb-2 text-3xl font-bold sm:text-4xl">How Break Tracker works</h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Track your paid and unpaid breaks to the second, and see how much active time you still need in your
            shift.
          </p>
          {custom && (
            <p className="mt-3 rounded-lg bg-teal-50 p-3 text-sm text-teal-900 dark:bg-teal-950 dark:text-teal-100">
              The numbers on this page use your current settings: {target} active time, {paid} min paid break,{' '}
              {unpaid} min unpaid break.
            </p>
          )}
        </header>

        <div className="grid gap-8">
          <Section id="overview" title="What it does">
            <p>
              Break Tracker is a personal stopwatch for your work breaks. With an 8-hour contract you need{' '}
              <Kbd>{target}</Kbd> of active time per shift. On top of that you have <Kbd>{paid} minutes</Kbd> of paid
              break and <Kbd>{unpaid} minutes</Kbd> of unpaid break. The app shows how much of each you have left, and
              how much active time is still missing.
            </p>
            <p>
              It is <Kbd>not connected to Astra</Kbd> or any company system, and it is not an official record. It only
              knows what you enter.
            </p>
          </Section>

          <Section id="quick-start" title="Quick start">
            <ol className="ml-5 list-decimal space-y-2">
              <li>
                When you start work, press <Kbd>Start shift</Kbd>.
              </li>
              <li>
                When you go on break, press <Kbd>Start paid break</Kbd> or <Kbd>Start unpaid break</Kbd>. When you are
                back, press <Kbd>End break</Kbd>.
              </li>
              <li>
                Forgot the timer? Under <Kbd>Log a break afterwards</Kbd>, enter the minutes and seconds and press{' '}
                <Kbd>Deduct</Kbd>.
              </li>
              <li>
                At the end of the day, press <Kbd>End shift</Kbd> (twice, to confirm).
              </li>
            </ol>
          </Section>

          <Section id="numbers" title="How the numbers work">
            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                ['Active time', 'Time since you pressed Start shift, minus all paid and unpaid breaks.'],
                ['Still needed', `${target} minus your active time. Turns into “Above target” once you reach it.`],
                ['Paid break left', `${paid} min minus your paid breaks. Shown in red with a minus sign if you go over.`],
                ['Unpaid break left', `${unpaid} min minus your unpaid breaks. Same colours as paid.`],
                [
                  'Expected end',
                  'Now + active time still needed + remaining paid break + remaining unpaid break. It assumes you take all your remaining break time.',
                ],
                ['Elapsed', 'Total time since the shift started, breaks included.'],
              ].map(([term, def]) => (
                <div key={term} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <dt className="font-semibold text-slate-900 dark:text-white">{term}</dt>
                  <dd className="text-sm">{def}</dd>
                </div>
              ))}
            </dl>
            <p className="font-medium text-slate-900 dark:text-white">Example with the default settings</p>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900">
                  <tr>
                    <th className="p-2 font-semibold">Time</th>
                    <th className="p-2 font-semibold">What happened</th>
                    <th className="p-2 font-semibold">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums dark:divide-slate-800">
                  <tr>
                    <td className="p-2">14:00:00</td>
                    <td className="p-2">Start shift</td>
                    <td className="p-2">Expected end 22:30:00 (7:10 + 0:50 + 0:30)</td>
                  </tr>
                  <tr>
                    <td className="p-2">15:00:00</td>
                    <td className="p-2">Paid break, 4 min 37 s</td>
                    <td className="p-2">Paid left 0:45:23</td>
                  </tr>
                  <tr>
                    <td className="p-2">17:00:00</td>
                    <td className="p-2">Unpaid break, 30 min</td>
                    <td className="p-2">Unpaid left 0:00:00</td>
                  </tr>
                  <tr>
                    <td className="p-2">18:00:00</td>
                    <td className="p-2">(looking at the app)</td>
                    <td className="p-2">Active 3:25:23, still needed 3:44:37</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              All times are saved as timestamps rounded to the whole second. The numbers stay correct even if the
              tab was in the background or the computer was asleep: they are recalculated from the timestamps, not
              counted up.
            </p>
          </Section>

          <Section id="logging" title="Logging breaks">
            <p>
              <Kbd>With the timer.</Kbd> Start the paid or unpaid break when you leave, end it when you are back. Only
              one break can run at a time. On a phone, a bar at the bottom of the screen shows the running break and
              an End break button.
            </p>
            <p>
              <Kbd>Afterwards.</Kbd> Choose Paid or Unpaid, enter minutes and seconds (for example 10 and 0), then
              press Deduct. The break is saved as <i>ending right now</i>, so a 10-minute break entered at 15:30:00
              becomes 15:20:00–15:30:00.
            </p>
            <p>
              A break entered afterwards must fit after the shift start and after your previous break. If it does not,
              the app tells you how much time is available. To log a break from earlier in the shift, use the timer or
              edit the times (see the next section).
            </p>
          </Section>

          <Section id="editing" title="Fixing mistakes">
            <p>
              Every finished break has <Kbd>Edit</Kbd> and <Kbd>Delete</Kbd> buttons, in the current shift and in{' '}
              <Kbd>Previous shifts</Kbd>. In Edit you can change the type and set the start and end to the second.
            </p>
            <p>The app refuses a break that:</p>
            <ul className="ml-5 list-disc space-y-1">
              <li>ends before it starts,</li>
              <li>starts before the shift started or goes past the end of the shift,</li>
              <li>overlaps another break,</li>
              <li>is in the future.</li>
            </ul>
            <p>Delete and End shift ask for a second click, so a single mis-tap does nothing.</p>
          </Section>

          <Section id="shifts" title="Shifts and midnight">
            <p>
              Everything is counted <Kbd>per shift</Kbd>, not per calendar day. A shift from 22:00 to 06:30 is one
              shift, and its breaks after midnight count against the same {paid} and {unpaid} minutes.
            </p>
            <p>
              If you forget to press End shift, the shift keeps running. Pressing Start shift the next day is not
              possible until you end it, so end it first and correct the time of the last break if needed.
            </p>
          </Section>

          <Section id="data" title="Your data and privacy">
            <p>
              Your shifts and breaks are stored only in <Kbd>this browser on this computer</Kbd> (in its{' '}
              <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">localStorage</code>). Nothing is sent to a
              server, there is no account, and colleagues cannot see each other’s data.
            </p>
            <p>This also means:</p>
            <ul className="ml-5 list-disc space-y-1">
              <li>Another browser, another computer or a phone starts empty.</li>
              <li>A private or incognito window forgets everything when you close it.</li>
              <li>Clearing your browser’s site data deletes your history.</li>
              <li>If you have the app open in two tabs, they stay in sync.</li>
            </ul>
          </Section>

          <Section id="backup" title="Backup and new computer">
            <p>
              In <Kbd>Settings and backup</Kbd>, press <Kbd>Download backup</Kbd> to save a .json file with all your
              shifts and settings. On another computer (or after clearing data), press{' '}
              <Kbd>Restore from backup…</Kbd> and choose that file. Restoring replaces everything currently saved in
              that browser, so it asks for confirmation.
            </p>
          </Section>

          <Section id="settings" title="Settings">
            <p>
              You can change the target active time (as hours:minutes, for example 7:10) and the paid and unpaid
              break minutes. <Kbd>Reset to 7:10 / 50 / 30</Kbd> restores the defaults. Changes apply right away,
              also to previous shifts shown in the list.
            </p>
          </Section>

          <Section id="limits" title="Limits">
            <ul className="ml-5 list-disc space-y-1">
              <li>
                The app measures what you enter. If Astra measures activity differently, the two numbers can differ.
              </li>
              <li>It does not detect breaks by itself: if you forget to log one, it is not counted.</li>
              <li>The last 400 shifts are kept; older ones are removed automatically.</li>
            </ul>
          </Section>

          <Section id="faq" title="FAQ">
            <dl className="grid gap-4">
              {[
                ['Does closing the tab stop the timer?', 'No. A running break keeps counting, because the app stores when it started. Open the page again and it shows the correct time.'],
                ['Can I see my colleagues’ breaks, or can they see mine?', 'No. Each person’s data stays in their own browser.'],
                ['I logged a break as paid, but it was unpaid.', 'Press Edit on that break, change the type, and press Save.'],
                ['Does it work on my phone?', 'Yes, the layout adapts to phones and tablets. The phone keeps its own separate data.'],
              ].map(([q, a]) => (
                <div key={q}>
                  <dt className="font-semibold text-slate-900 dark:text-white">{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
            <p>
              <Link to="/" className="font-medium text-teal-700 underline underline-offset-4 dark:text-teal-400">
                Back to the tracker
              </Link>
            </p>
          </Section>
        </div>
      </article>
    </div>
  )
}
