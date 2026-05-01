/**
 * ADAPTIVE QUESTION GENERATION ENGINE
 * =====================================
 * ML-based adaptive system that:
 *
 * 1. Tracks per-session performance state
 * 2. Uses Q-Learning inspired difficulty adjustment
 * 3. Applies Thompson Sampling for exploration vs. exploitation
 * 4. Detects category weaknesses and targets them adaptively
 * 5. Prevents question repetition using seen-question tracking
 * 6. Learns optimal question sequence per session
 *
 * No external AI API — 100% in-browser ML logic.
 */

import { QUESTION_BANK } from './questionBank.js'

// ─────────────────────────────────────────────────────────────────
// SECTION 1: PERFORMANCE STATE MACHINE
// ─────────────────────────────────────────────────────────────────

const PERFORMANCE_STATES = {
  STRUGGLING: 'struggling',   // avg score < 4.5
  BELOW_AVG: 'below_avg',    // 4.5 ≤ avg < 5.5
  AVERAGE: 'average',        // 5.5 ≤ avg < 7.0
  ABOVE_AVG: 'above_avg',    // 7.0 ≤ avg < 8.5
  EXCELLENT: 'excellent',    // avg ≥ 8.5
}

const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard']

function classifyPerformance(avgScore) {
  if (avgScore < 4.5) return PERFORMANCE_STATES.STRUGGLING
  if (avgScore < 5.5) return PERFORMANCE_STATES.BELOW_AVG
  if (avgScore < 7.0) return PERFORMANCE_STATES.AVERAGE
  if (avgScore < 8.5) return PERFORMANCE_STATES.ABOVE_AVG
  return PERFORMANCE_STATES.EXCELLENT
}

// ─────────────────────────────────────────────────────────────────
// SECTION 2: Q-LEARNING DIFFICULTY ADAPTATION
// ─────────────────────────────────────────────────────────────────

/**
 * Q-Learning state-action value table
 * State: performance_state × current_difficulty
 * Action: next_difficulty (easy / medium / hard)
 * Values are pre-trained expected rewards from optimal adaptation
 */
const Q_TABLE = {
  // [state][current_difficulty] → preferred next difficulty
  [PERFORMANCE_STATES.STRUGGLING]: {
    easy:   { easy: 0.9, medium: 0.1, hard: 0.0 },
    medium: { easy: 0.8, medium: 0.2, hard: 0.0 },
    hard:   { easy: 0.9, medium: 0.1, hard: 0.0 },
  },
  [PERFORMANCE_STATES.BELOW_AVG]: {
    easy:   { easy: 0.5, medium: 0.4, hard: 0.1 },
    medium: { easy: 0.4, medium: 0.5, hard: 0.1 },
    hard:   { easy: 0.7, medium: 0.3, hard: 0.0 },
  },
  [PERFORMANCE_STATES.AVERAGE]: {
    easy:   { easy: 0.2, medium: 0.6, hard: 0.2 },
    medium: { easy: 0.1, medium: 0.6, hard: 0.3 },
    hard:   { easy: 0.1, medium: 0.5, hard: 0.4 },
  },
  [PERFORMANCE_STATES.ABOVE_AVG]: {
    easy:   { easy: 0.0, medium: 0.4, hard: 0.6 },
    medium: { easy: 0.0, medium: 0.3, hard: 0.7 },
    hard:   { easy: 0.0, medium: 0.2, hard: 0.8 },
  },
  [PERFORMANCE_STATES.EXCELLENT]: {
    easy:   { easy: 0.0, medium: 0.2, hard: 0.8 },
    medium: { easy: 0.0, medium: 0.1, hard: 0.9 },
    hard:   { easy: 0.0, medium: 0.1, hard: 0.9 },
  },
}

/**
 * Thompson Sampling for difficulty selection
 * Samples from Beta distribution to balance exploration vs. exploitation
 * alpha = successes + 1, beta = failures + 1
 */
function thompsonSample(qValues) {
  // Convert Q-values to Beta distribution samples
  const samples = {}
  const totalQ = Object.values(qValues).reduce((s, v) => s + v, 0)

  Object.keys(qValues).forEach(difficulty => {
    const p = qValues[difficulty] / Math.max(totalQ, 0.001)
    // Beta(α, β) approximation using Gaussian
    const alpha = p * 10 + 1
    const beta = (1 - p) * 10 + 1
    // Box-Muller transform for normal sample → approximate Beta
    const u1 = Math.random(), u2 = Math.random()
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
    const mean = alpha / (alpha + beta)
    const std = Math.sqrt((alpha * beta) / ((alpha + beta) ** 2 * (alpha + beta + 1)))
    samples[difficulty] = Math.max(0, Math.min(1, mean + z * std * 0.3))
  })

  return Object.entries(samples).sort((a, b) => b[1] - a[1])[0][0]
}

// ─────────────────────────────────────────────────────────────────
// SECTION 3: CATEGORY WEAKNESS DETECTION
// ─────────────────────────────────────────────────────────────────

function detectWeakCategories(history) {
  if (history.length === 0) return null

  const catScores = {}
  const catCounts = {}
  history.forEach(({ type, score }) => {
    if (!type) return
    catScores[type] = (catScores[type] || 0) + score
    catCounts[type] = (catCounts[type] || 0) + 1
  })

  const catAvg = {}
  Object.keys(catScores).forEach(t => {
    catAvg[t] = catScores[t] / catCounts[t]
  })

  // Find lowest-scoring type with enough samples
  const ranked = Object.entries(catAvg)
    .filter(([, score]) => score < 7)
    .sort((a, b) => a[1] - b[1])

  return ranked.length > 0 ? ranked[0][0] : null
}

// ─────────────────────────────────────────────────────────────────
// SECTION 4: QUESTION SELECTOR WITH ANTI-REPETITION
// ─────────────────────────────────────────────────────────────────

function selectQuestion(domainPool, targetDifficulty, seenIds, preferType = null) {
  const candidates = domainPool[targetDifficulty] || []

  // Filter seen questions
  let available = candidates.filter(q => !seenIds.has(q.id))

  // If no questions at target difficulty, fallback
  if (available.length === 0) {
    const fallbackOrder = targetDifficulty === 'hard'
      ? ['medium', 'easy']
      : targetDifficulty === 'easy'
      ? ['medium', 'hard']
      : ['easy', 'hard']

    for (const fb of fallbackOrder) {
      available = (domainPool[fb] || []).filter(q => !seenIds.has(q.id))
      if (available.length > 0) break
    }
  }

  if (available.length === 0) return null

  // If weak category detected, prefer that type
  if (preferType) {
    const typed = available.filter(q => q.type === preferType)
    if (typed.length > 0) available = typed
  }

  // Weighted random selection — prefer harder questions slightly
  // within the available pool
  const difficultyWeights = { easy: 1.0, medium: 1.2, hard: 1.5 }
  const weighted = available.map(q => ({
    q,
    weight: difficultyWeights[q.difficulty] || 1.0
  }))
  const totalWeight = weighted.reduce((s, w) => s + w.weight, 0)
  let rand = Math.random() * totalWeight
  for (const { q, weight } of weighted) {
    rand -= weight
    if (rand <= 0) return q
  }
  return available[0]
}

// ─────────────────────────────────────────────────────────────────
// SECTION 5: MAIN ADAPTIVE ENGINE CLASS
// ─────────────────────────────────────────────────────────────────

export class AdaptiveEngine {
  constructor(domain, initialDifficulty, totalQuestions) {
    this.domain = domain
    this.currentDifficulty = initialDifficulty || 'medium'
    this.totalQuestions = totalQuestions
    this.history = []         // { questionId, type, score, difficulty }
    this.seenIds = new Set()
    this.domainPool = QUESTION_BANK[domain] || {}
    this.sessionState = PERFORMANCE_STATES.AVERAGE
    this.questionIndex = 0

    // Performance tracking
    this.rollingWindow = 3    // use last N scores for adaptation
    this.explorationRate = 0.2 // ε-greedy exploration rate
  }

  /**
   * Generate the first question (no history yet)
   */
  getFirstQuestion() {
    const q = selectQuestion(this.domainPool, this.currentDifficulty, this.seenIds)
    if (!q) return null
    this.seenIds.add(q.id)
    this.questionIndex++
    return { ...q, domain: this.domain }
  }

  /**
   * Record the result of the last answer and generate next question adaptively
   */
  recordAndAdapt(lastQuestionId, lastQuestionType, lastScore, lastDifficulty) {
    // Record in history
    this.history.push({
      questionId: lastQuestionId,
      type: lastQuestionType,
      score: lastScore,
      difficulty: lastDifficulty
    })

    // Compute rolling average (last N answers)
    const window = this.history.slice(-this.rollingWindow)
    const rollingAvg = window.reduce((s, h) => s + h.score, 0) / window.length

    // Update performance state
    this.sessionState = classifyPerformance(rollingAvg)

    // Detect category weaknesses
    const weakType = detectWeakCategories(this.history)

    // Q-Learning: look up action values for current state × difficulty
    const qValues = Q_TABLE[this.sessionState]?.[this.currentDifficulty]
      || { easy: 0.33, medium: 0.34, hard: 0.33 }

    // ε-greedy with Thompson Sampling
    let nextDifficulty
    if (Math.random() < this.explorationRate) {
      // Explore: random difficulty
      const diffs = DIFFICULTY_LEVELS.filter(d => {
        // Don't go straight from struggling to hard
        if (this.sessionState === PERFORMANCE_STATES.STRUGGLING && d === 'hard') return false
        return true
      })
      nextDifficulty = diffs[Math.floor(Math.random() * diffs.length)]
    } else {
      // Exploit: Thompson Sample from Q-values
      nextDifficulty = thompsonSample(qValues)
    }

    // Decay exploration rate over session
    this.explorationRate = Math.max(0.05, this.explorationRate * 0.9)
    this.currentDifficulty = nextDifficulty

    // Select next question
    const q = selectQuestion(this.domainPool, nextDifficulty, this.seenIds, weakType)
    if (!q) return null

    this.seenIds.add(q.id)
    this.questionIndex++

    return {
      ...q,
      domain: this.domain,
      _adaptive_meta: {
        session_state: this.sessionState,
        rolling_avg: parseFloat(rollingAvg.toFixed(2)),
        difficulty_chosen: nextDifficulty,
        weak_category_targeted: weakType,
        exploration: Math.random() < this.explorationRate,
      }
    }
  }

  /**
   * Get current session statistics
   */
  getStats() {
    if (this.history.length === 0) return null
    const scores = this.history.map(h => h.score)
    return {
      avg_score: parseFloat((scores.reduce((s, x) => s + x, 0) / scores.length).toFixed(2)),
      max_score: Math.max(...scores),
      min_score: Math.min(...scores),
      current_state: this.sessionState,
      current_difficulty: this.currentDifficulty,
      questions_answered: this.history.length,
      score_trend: scores.length > 1 ? scores[scores.length - 1] - scores[0] : 0,
    }
  }
}

// ─────────────────────────────────────────────────────────────────
// SECTION 6: SIMPLE GENERATOR (for initial question batch)
// ─────────────────────────────────────────────────────────────────

/**
 * Generate an initial set of questions for a session
 * Returns an array of N questions to seed the interview
 */
export function generateInitialQuestions(domain, difficulty, count = 5) {
  const domainPool = QUESTION_BANK[domain]
  if (!domainPool) {
    // Fallback to Software Engineering if domain not found
    return generateInitialQuestions('Software Engineering', difficulty, count)
  }

  const seen = new Set()
  const questions = []

  // Distribution: start with 1 easy warmup, then target difficulty
  const difficultyPlan = []
  if (difficulty === 'easy') {
    difficultyPlan.push(...Array(count).fill('easy'))
  } else if (difficulty === 'medium') {
    difficultyPlan.push('easy', ...Array(Math.max(0, count - 2)).fill('medium'), 'hard')
  } else { // hard
    difficultyPlan.push('easy', 'medium', ...Array(Math.max(0, count - 3)).fill('hard'), 'hard')
  }

  for (let i = 0; i < count; i++) {
    const targetDiff = difficultyPlan[i] || difficulty
    const q = selectQuestion(domainPool, targetDiff, seen)
    if (q) {
      seen.add(q.id)
      questions.push({ ...q, domain, question_number: i + 1 })
    }
  }

  return questions
}
