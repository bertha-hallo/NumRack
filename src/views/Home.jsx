/**
 * Home view: the first page a new visitor sees.
 * Shows what MathMate does, then sends them to enter their name.
 */

import MathMateLogo from '../components/MathMateLogo'
import Avatar from '../components/Avatar'
import Button from '../components/Button'
import NotesChip from '../components/NotesChip'
import MathText, { MathView } from '../components/MathText'
import { MATH_TOPICS } from '../data/mathTopics'

const LESSON_STEPS = [
  {
    title: 'Ask',
    text: 'Type a problem, pick a topic, or paste what your teacher gave you.',
  },
  {
    title: 'Follow the steps',
    text: 'MathMate works through the method with you. It never just hands over the answer.',
  },
  {
    title: 'Practice',
    text: 'Get three fresh questions on the same idea.',
  },
  {
    title: 'Check',
    text: 'Answer them and get marked straight away, with a walkthrough for anything you missed.',
  },
]

function Delay({ ms, children, className = '' }) {
  return (
    <span className={`write-in ${className}`} style={{ '--d': `${ms}ms` }}>
      {children}
    </span>
  )
}

function HeroDemo() {
  return (
    <div className="sheet p-4 sm:p-6 w-full" aria-label="Example of a MathMate lesson">
      <div className="flex justify-end mb-4">
        <div className="bg-leaf text-on-leaf rounded-2xl rounded-br-md px-4 py-2.5">
          Help me factor <MathText text="$x^2 - 9$" />
        </div>
      </div>

      <div className="flex gap-2.5 sm:gap-3">
        <Avatar size={32} mood="happy" className="mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-ink-soft mb-1">
            <span className="font-semibold text-ink">MathMate</span>
          </p>
          <div className="tutor-text bg-paper-raised border border-graph rounded-2xl rounded-tl-md px-4 sm:px-5 py-3">
            <Delay ms={500} className="block">
              <p className="my-1">
                This is a <strong>difference of two squares</strong>, so it follows a pattern.
              </p>
            </Delay>

            <ol className="tutor-steps">
              <li>
                <span className="step-no fade-delay" style={{ '--d': '1500ms' }} aria-hidden="true">1</span>
                <Delay ms={1500} className="block">
                  Spot the squares: <MathText text="$x^2$" /> is a square, and <MathText text="$9 = 3^2$" />.
                </Delay>
              </li>
              <li>
                <span className="step-no fade-delay" style={{ '--d': '2500ms' }} aria-hidden="true">2</span>
                <Delay ms={2500} className="block">
                  Use <MathText text="$a^2 - b^2 = (a - b)(a + b)$" /> with <MathText text="$a = x$" /> and <MathText text="$b = 3$" />.
                </Delay>
              </li>
              <li>
                <span className="step-no fade-delay" style={{ '--d': '3500ms' }} aria-hidden="true">3</span>
                <Delay ms={3500} className="block">
                  Write the factors:
                  <MathView tex="x^2 - 9 = (x - 3)(x + 3)" display />
                </Delay>
              </li>
            </ol>

            <Delay ms={4600} className="block">
              <p className="my-1">Want to try one yourself?</p>
            </Delay>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home({ onStart }) {
  return (
    <div className="math-bg min-h-[100dvh] text-ink">
      <a href="#home-main" className="skip-link">Skip to content</a>

      <header className="sticky top-0 z-30 border-b border-graph bg-paper/85 backdrop-blur-md">
        <div className="mx-auto max-w-content px-5 sm:px-8 h-16 flex items-center justify-between">
          <MathMateLogo size="sm" />
          <Button variant="primary" onClick={onStart}>Start learning</Button>
        </div>
      </header>

      <main id="home-main">
        {/* Hero */}
        <section className="mx-auto max-w-content px-5 sm:px-8 py-8 sm:py-10 min-h-[calc(100dvh-4rem)] grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14 content-center items-center">
          <div>
            <h1 className="font-display font-bold text-[2.2rem] sm:text-5xl lg:text-[3.4rem] leading-[1.04] tracking-tight">
              A maths tutor that shows its working.
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-ink-soft max-w-[32rem] leading-relaxed">
              Ask about homework or a topic you missed. MathMate walks through every step, teaches from your class notes, and marks your practice answers.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={onStart} className="!px-7 !py-3 text-base">
                Start learning
              </Button>
              <a
                href="#how"
                className="inline-flex items-center rounded-lg px-4 py-3 max-sm:-ml-4 font-semibold text-leaf-deep hover:bg-leaf/10 transition-colors"
              >
                See how a lesson goes
              </a>
            </div>
            <p className="mt-4 text-ink-soft">Free to use. No account, just your first name.</p>
          </div>

          <HeroDemo />
        </section>

        {/* How a lesson goes: a true sequence */}
        <section id="how" className="border-t border-graph bg-paper-raised/70">
          <div className="mx-auto max-w-content px-5 sm:px-8 py-16 sm:py-20 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                A lesson, start to finish
              </h2>
              <p className="mt-4 text-lg text-ink-soft max-w-[26rem]">
                You stay in charge of the pace. Repeat any step until it makes sense.
              </p>
            </div>

            <ol className="tutor-steps !ml-8 sm:!ml-10 !my-0 !pl-6 space-y-8">
              {LESSON_STEPS.map((step, i) => (
                <li key={step.title}>
                  <span className="step-no !text-xl" aria-hidden="true">{i + 1}</span>
                  <h3 className="font-display font-bold text-xl">{step.title}</h3>
                  <p className="mt-1 text-lg text-ink-soft max-w-[34rem]">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Notes */}
        <section className="border-t border-graph">
          <div className="mx-auto max-w-content px-5 sm:px-8 py-16 sm:py-20 grid gap-10 lg:grid-cols-2 lg:gap-14 items-center">
            <div className="sheet p-5 sm:p-6 order-2 lg:order-1">
              <p className="text-sm font-semibold text-ink-soft mb-2">Your notes</p>
              <p className="text-lg leading-relaxed">
                Difference of two squares:{' '}
                <span className="bg-lemon-wash px-1 rounded whitespace-nowrap">
                  <MathText text="$a^2 - b^2 = (a - b)(a + b)$" />
                </span>
              </p>
              <div className="mt-5 pt-5 border-t border-dashed border-graph flex gap-3">
                <Avatar size={32} mood="idle" className="mt-0.5" />
                <div className="min-w-0">
                  <NotesChip />
                  <p className="mt-2 text-ink">
                    Your notes use the pattern <MathText text="$a^2 - b^2$" />. Let's apply it to <MathText text="$x^2 - 9$" />.
                  </p>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Teaches from your own notes
              </h2>
              <p className="mt-4 text-lg text-ink-soft max-w-[32rem] leading-relaxed">
                Paste your notes or upload a PDF. Explanations and practice questions then follow what your class actually covered, in the way your teacher wrote it.
              </p>
            </div>
          </div>
        </section>

        {/* Topics */}
        <section className="border-t border-graph bg-paper-raised/70">
          <div className="mx-auto max-w-content px-5 sm:px-8 py-16 sm:py-20">
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
              What you can learn
            </h2>
            <p className="mt-4 text-lg text-ink-soft max-w-[34rem]">
              Secondary-school maths, from fractions to trigonometry. Pick a topic, or ask about anything else.
            </p>

            <ul className="ruled-list mt-10">
              {MATH_TOPICS.map((topic) => (
                <li key={topic.id} className="flex items-center gap-4 sm:gap-8 py-6">
                  <span
                    className="font-display font-bold text-4xl sm:text-5xl w-16 sm:w-24 text-center text-leaf shrink-0"
                    aria-hidden="true"
                  >
                    {topic.symbol}
                    {topic.subscript && <sup className="text-2xl">{topic.subscript}</sup>}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-xl">{topic.label}</h3>
                    <p className="mt-1 text-ink-soft">
                      {topic.subtopics.slice(0, 5).join(', ')} and more.
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Closing call */}
        <section className="border-t border-graph">
          <div className="mx-auto max-w-content px-5 sm:px-8 py-16 sm:py-24 flex flex-col items-start sm:flex-row sm:items-center gap-8 sm:gap-12">
            <Avatar size={72} mood="happy" />
            <div className="flex-1">
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Ready when you are.
              </h2>
              <p className="mt-3 text-lg text-ink-soft">Tell MathMate your name and ask your first question.</p>
            </div>
            <Button variant="primary" onClick={onStart} className="!px-7 !py-3 text-base">
              Start learning
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-graph bg-paper-raised/70">
        <div className="mx-auto max-w-content px-5 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4">
          <MathMateLogo size="sm" />
          <p className="text-ink-soft">Made for secondary-school maths.</p>
        </div>
      </footer>
    </div>
  )
}
