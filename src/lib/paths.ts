/**
 * Curated learning paths — ordered journeys through real guides + content items.
 * Slugs verified against the live DB (2026-07-21). Progress overlay matches
 * the `progress` table exactly: (item_type, item_slug).
 * Free users see and walk every curated path; the PERSONALIZED path builder
 * (Ada) is gated by entitlements.learningPaths (Pro perk).
 */
import { isExploreEnabled } from '@/lib/flags'

export type PathStep = {
  type: 'guide' | 'content'
  slug: string
  title: string
}

export type LearningPath = {
  id: string
  title: string
  emoji: string
  blurb: string
  steps: PathStep[]
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'ai-foundations',
    title: 'AI Foundations',
    emoji: '🚀',
    blurb: 'Zero to "oh, NOW I get it" — the five lessons everyone should start with.',
    // Mirrors the "Basics of AI" TikTok series, episode for episode (Ernest, 2026-12-02):
    // BOAI-01 doesn't think · 02 nesting dolls · 03 fanciest autocomplete · 04 paying the meter · 05 prompts.
    steps: [
      { type: 'guide', slug: 'how-ai-actually-thinks-spoiler-it-doesnt', title: "How AI Actually Thinks (Spoiler: It Doesn't)" },
      { type: 'guide', slug: 'ai-vs-machine-learning-vs-deep-learning-whats-the-difference', title: 'AI vs Machine Learning vs Deep Learning' },
      { type: 'guide', slug: 'llms-explained-the-worlds-fanciest-autocomplete', title: "LLMs Explained: The World's Fanciest Autocomplete" },
      { type: 'guide', slug: 'what-are-ai-tokens-and-why-do-they-cost-money', title: 'What Are AI Tokens and Why Do They Cost Money?' },
      { type: 'guide', slug: 'what-is-a-prompt-and-why-does-wording-matter', title: 'What Is a Prompt and Why Does Wording Matter?' },
    ],
  },
  {
    id: 'prompt-master',
    title: 'Prompt Master',
    emoji: '🎯',
    blurb: 'Talk to AI like a pro: clearer asks, better answers, your own voice.',
    steps: [
      { type: 'guide', slug: 'how-to-talk-to-ai-like-a-pro-prompt-engineering-101', title: 'How to Talk to AI Like a Pro (Prompt Engineering 101)' },
      { type: 'content', slug: 'write-better-ai-prompts', title: 'Write Better AI Prompts' },
      { type: 'content', slug: 'teach-ai-your-style', title: 'Teach AI Your Style' },
      { type: 'content', slug: 'summarize-anything-fast', title: 'Summarize Anything in 60 Seconds' },
      { type: 'content', slug: 'when-ai-says-i-dont-know', title: 'When AI Says "I Don\'t Know"' },
    ],
  },
  {
    id: 'ai-powered-life',
    title: 'The AI-Powered Life',
    emoji: '🏡',
    blurb: 'Inbox, dinners, bedtime stories, gifts — everyday wins in under an hour.',
    steps: [
      { type: 'content', slug: 'first-ai-assistant-10-minutes', title: 'Your First AI Assistant in 10 Minutes' },
      { type: 'content', slug: 'tame-your-inbox-with-ai', title: 'Tame Your Inbox With AI' },
      { type: 'content', slug: 'ai-groceries-and-meals', title: 'Groceries and Meals on Autopilot' },
      { type: 'content', slug: 'family-story-time-ai', title: 'Family Story Time, Supercharged' },
      { type: 'content', slug: 'ai-gift-genius', title: 'The Gift Genius' },
    ],
  },
  {
    id: 'ai-for-business',
    title: 'AI for Your Business',
    emoji: '💼',
    blurb: 'From idea to landing page — the lean path for builders and side-hustlers.',
    steps: [
      { type: 'guide', slug: 'ai-for-small-business-your-first-steps-made-simple', title: 'AI for Small Business: Your First Steps Made Simple' },
      { type: 'guide', slug: 'test-your-big-idea-before-building-it', title: 'Test Your Big Idea Before Building It' },
      { type: 'guide', slug: 'mvp-build-less-learn-more', title: 'MVP: Build Less, Learn More' },
      { type: 'guide', slug: 'landing-pages-that-actually-work-your-step-by-step-guide', title: 'Landing Pages That Actually Work' },
      { type: 'guide', slug: 'email-marketing-your-money-making-friend', title: 'Email Marketing: Your Money-Making Friend' },
    ],
  },
  {
    id: 'understand-the-machine',
    title: 'Understand the Machine',
    emoji: '🧠',
    blurb: 'Go one level deeper: embeddings, RAG, fine-tuning, and why safety matters.',
    steps: [
      { type: 'guide', slug: 'ai-vs-machine-learning-vs-deep-learning-whats-the-difference', title: 'AI vs Machine Learning vs Deep Learning' },
      { type: 'guide', slug: 'how-ai-reads-between-the-lines-understanding-embeddings', title: 'How AI Reads Between the Lines: Embeddings' },
      { type: 'guide', slug: 'teaching-ai-your-own-data-rag-made-simple', title: 'Teaching AI Your Own Data: RAG Made Simple' },
      { type: 'guide', slug: 'fine-tuning-ai-teaching-your-robot-friend-new-tricks', title: 'Fine-Tuning AI: New Tricks for Your Robot Friend' },
      { type: 'guide', slug: 'ai-safety-why-your-digital-assistant-needs-boundaries', title: 'AI Safety: Why Assistants Need Boundaries' },
    ],
  },
]

/**
 * Where a path step lives, or null when its surface is switched off.
 * Content steps live under /explore, which is parked behind EXPLORE_ENABLED
 * (2026-12-02); while it is off those steps render as "Coming soon", unlinked.
 */
export function stepHref(step: PathStep, exploreEnabled: boolean = isExploreEnabled()): string | null {
  if (step.type === 'guide') return `/guides/${step.slug}`
  return exploreEnabled ? `/explore/${step.slug}` : null
}

/** Steps a visitor can open right now. */
export function reachableSteps(path: LearningPath, exploreEnabled: boolean = isExploreEnabled()): PathStep[] {
  return path.steps.filter((s) => stepHref(s, exploreEnabled) !== null)
}

/**
 * A path is listed only when at least this many of its lessons open today
 * (2026-12-02: while Explore is parked, Prompt Master would be 4 of 5 "Coming soon").
 * Paths shorter than this need every step to open.
 */
export const MIN_OPENABLE_STEPS = 4

/** Paths a visitor can mostly walk right now (others are hidden, not shown half-empty). */
export function visiblePaths(exploreEnabled: boolean = isExploreEnabled()): LearningPath[] {
  return LEARNING_PATHS.filter(
    (p) => reachableSteps(p, exploreEnabled).length >= Math.min(MIN_OPENABLE_STEPS, p.steps.length),
  )
}

/** The next path step after a guide, if that guide sits on a curated path. */
export function nextStepAfterGuide(
  slug: string,
  exploreEnabled: boolean = isExploreEnabled(),
): { path: LearningPath; step: PathStep; href: string } | null {
  for (const path of LEARNING_PATHS) {
    const i = path.steps.findIndex((s) => s.type === 'guide' && s.slug === slug)
    if (i === -1) continue
    for (const step of path.steps.slice(i + 1)) {
      const href = stepHref(step, exploreEnabled)
      if (href) return { path, step, href }
    }
  }
  return null
}
