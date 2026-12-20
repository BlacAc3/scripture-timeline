import { Check, ArrowRight, RotateCcw } from 'lucide-react'
import { planSteps, nextUnread } from '../lib/plan'
import { fmtRange } from '../lib/years'
import { useGoEra, useReader } from '../lib/nav'
import { usePrefs } from '../store'
import { RefChip } from './RefChip'
import { ConfBadge } from './Confidence'

/** The timeline's events as a reading plan, in historical order, with progress kept on this device. */
export default function Plan() {
  const done = usePrefs((s) => s.planDone)
  const setStep = usePrefs((s) => s.setPlanStep)
  const reset = usePrefs((s) => s.resetPlan)
  const goEra = useGoEra()
  const { open } = useReader()
  const next = nextUnread(done)
  const n = planSteps.filter((s) => done.includes(s.id)).length
  const eras = [...new Map(planSteps.map((s) => [s.era.id, s.era])).values()]

  return (
    <div className="page plan-page">
      <header className="page-head">
        <h1>Read the story in historical order</h1>
        <p>
          The Bible isn’t arranged by date: the prophets sit after the histories they belong inside, and Paul’s letters before the Acts that frames them. This plan follows the timeline instead, from Abraham to the end of the apostolic age. Each step is one event and the passages that tell it.
        </p>
        <div className="plan-progress">
          <div className="plan-bar" role="progressbar" aria-label="Plan progress" aria-valuemin={0} aria-valuemax={planSteps.length} aria-valuenow={n}>
            <span style={{ width: `${(n / planSteps.length) * 100}%` }} />
          </div>
          <span className="plan-count">
            {n} of {planSteps.length} read
          </span>
          {next && (
            <button className="btn btn-primary" onClick={() => open(next.refs[0])}>
              {n ? 'Continue' : 'Start'}: {next.event.title} <ArrowRight size={15} aria-hidden />
            </button>
          )}
          {n > 0 && (
            <button className="btn btn-ghost" onClick={() => confirm('Clear your reading progress on this device?') && reset()}>
              <RotateCcw size={14} aria-hidden /> Start over
            </button>
          )}
        </div>
        <p className="plan-note">Progress is saved in this browser only. In the reader, a bar shows when a chapter belongs to the plan, with a button to mark it read and go on.</p>
      </header>

      {eras.map((era) => (
        <section key={era.id} className="lib-section plan-era" aria-labelledby={`plan-${era.id}`}>
          <h2 id={`plan-${era.id}`}>
            <span className="era-dot" style={{ background: era.color }} aria-hidden /> {era.name}
          </h2>
          <ol className="plan-list">
            {planSteps
              .filter((s) => s.era.id === era.id)
              .map((s) => {
                const isDone = done.includes(s.id)
                const num = planSteps.indexOf(s) + 1
                return (
                  <li key={s.id} className={`plan-step ${isDone ? 'is-done' : ''} ${next?.id === s.id ? 'is-next' : ''}`} style={{ '--c': era.color } as React.CSSProperties}>
                    <button className="plan-check" aria-pressed={isDone} aria-label={`Step ${num}: ${s.event.title}. ${isDone ? 'Read' : 'Mark as read'}`} onClick={() => setStep(s.id, !isDone)}>
                      {isDone ? <Check size={15} aria-hidden /> : <span aria-hidden>{num}</span>}
                    </button>
                    <div className="plan-body">
                      <div className="plan-head">
                        <h3>{s.event.title}</h3>
                        <span className="plan-date">
                          {fmtRange(s.event.date, true)} <ConfBadge c={s.event.confidence} />
                        </span>
                      </div>
                      <div className="plan-refs">
                        {s.refs.map((r) => (
                          <RefChip key={r} r={r} />
                        ))}
                        <button className="link plan-where" onClick={() => goEra(era.id, `event:${s.event.id}`)}>
                          On the timeline
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
          </ol>
        </section>
      ))}
    </div>
  )
}
