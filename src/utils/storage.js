/**
 * CLOUD STORAGE MODULE — Firebase Firestore + localStorage fallback
 * =================================================================
 * Replaces pure localStorage with Firebase Firestore cloud storage.
 * Strategy: write to Firestore + local cache; read Firestore first, fallback to cache.
 *
 * Firestore Collections:
 *  interviews/{id}    — session data (answers, scores, feedback)
 *  users/{userId}     — user profile and aggregated stats
 *  evaluations/{id}   — per-question evaluation results
 */

import {
  db, Collections,
  collection, doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp,
} from '../firebase.js'

// ── Local cache (offline fallback) ───────────────────────────────
const CACHE_KEY = 'interview_platform_data'
function getCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || { interviews: [] }
  } catch { return { interviews: [] } }
}
function setCache(store) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(store)) } catch {}
}
function updateCache(interview) {
  const store = getCache()
  if (!store.interviews) store.interviews = []
  const idx = store.interviews.findIndex(i => i.id === interview.id)
  if (idx !== -1) store.interviews[idx] = interview
  else store.interviews.unshift(interview)
  setCache(store)
}
function normalizeDoc(data, id) {
  const out = { ...data, id }
  if (out.createdAt?.toDate)   out.createdAt   = out.createdAt.toDate().toISOString()
  if (out.completedAt?.toDate) out.completedAt = out.completedAt.toDate().toISOString()
  return out
}

// ── CREATE ───────────────────────────────────────────────────────
export async function createInterview({ userId, role, domain, difficulty, totalQuestions }) {
  const id = `interview_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  const interview = {
    id, userId, role, domain, difficulty, totalQuestions,
    status: 'in_progress', createdAt: new Date().toISOString(),
    completedAt: null, questions: [], answers: [], scores: [],
    feedback: null, overallScore: null,
  }
  try {
    await setDoc(doc(db, Collections.INTERVIEWS, id), { ...interview, createdAt: serverTimestamp() })
  } catch (e) { console.warn('[Firebase] createInterview:', e.message) }
  updateCache(interview)
  return interview
}

// ── UPDATE ───────────────────────────────────────────────────────
export async function updateInterview(id, updates) {
  const fsUpdates = { ...updates }
  if (updates.completedAt) fsUpdates.completedAt = serverTimestamp()
  try {
    await updateDoc(doc(db, Collections.INTERVIEWS, id), fsUpdates)
  } catch (e) { console.warn('[Firebase] updateInterview:', e.message) }
  const store = getCache()
  if (!store.interviews) store.interviews = []
  const idx = store.interviews.findIndex(i => i.id === id)
  if (idx !== -1) { store.interviews[idx] = { ...store.interviews[idx], ...updates }; setCache(store); return store.interviews[idx] }
  return null
}

// ── READ ONE ─────────────────────────────────────────────────────
export async function getInterview(id) {
  try {
    const snap = await getDoc(doc(db, Collections.INTERVIEWS, id))
    if (snap.exists()) { const d = normalizeDoc(snap.data(), snap.id); updateCache(d); return d }
  } catch (e) { console.warn('[Firebase] getInterview:', e.message) }
  return getCache().interviews?.find(i => i.id === id) || null
}

// ── READ ALL FOR USER ─────────────────────────────────────────────
export async function getUserInterviews(userId) {
  try {
    const q = query(collection(db, Collections.INTERVIEWS), where('userId', '==', userId), orderBy('createdAt', 'desc'), limit(50))
    const snap = await getDocs(q)
    const results = snap.docs.map(d => normalizeDoc(d.data(), d.id))
    const store = getCache()
    if (!store.interviews) store.interviews = []
    results.forEach(r => { const i = store.interviews.findIndex(x => x.id === r.id); if (i !== -1) store.interviews[i] = r; else store.interviews.push(r) })
    setCache(store)
    return results
  } catch (e) {
    console.warn('[Firebase] getUserInterviews:', e.message)
    return getCache().interviews?.filter(i => i.userId === userId) || []
  }
}

// ── USER STATS ───────────────────────────────────────────────────
export async function getUserStats(userId) {
  const interviews = await getUserInterviews(userId)
  const completed = interviews.filter(i => i.status === 'completed')
  const totalInterviews = completed.length
  const avgScore = totalInterviews > 0 ? completed.reduce((s, i) => s + (i.overallScore || 0), 0) / totalInterviews : 0
  const bestScore = totalInterviews > 0 ? Math.max(...completed.map(i => i.overallScore || 0)) : 0
  const domainCounts = {}
  completed.forEach(i => { domainCounts[i.domain] = (domainCounts[i.domain] || 0) + 1 })
  const topDomain = Object.entries(domainCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null
  const recentScores = completed.slice(0, 7).map(i => ({
    date: new Date(i.completedAt || i.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: i.overallScore || 0, domain: i.domain,
  })).reverse()
  try {
    await setDoc(doc(db, Collections.USERS, userId), { totalInterviews, avgScore: parseFloat(avgScore.toFixed(2)), bestScore, topDomain, lastActiveAt: serverTimestamp() }, { merge: true })
  } catch (e) { console.warn('[Firebase] stats sync:', e.message) }
  return { totalInterviews, avgScore, bestScore, topDomain, recentScores, completed }
}

// ── SAVE USER PROFILE ─────────────────────────────────────────────
export async function saveUserProfile({ userId, email, displayName }) {
  try {
    await setDoc(doc(db, Collections.USERS, userId), { email, displayName, createdAt: serverTimestamp(), lastActiveAt: serverTimestamp() }, { merge: true })
  } catch (e) { console.warn('[Firebase] saveUserProfile:', e.message) }
}

// ── SAVE PER-QUESTION EVALUATION ──────────────────────────────────
export async function saveEvaluation({ interviewId, userId, questionIndex, evaluation }) {
  try {
    await setDoc(doc(db, Collections.EVALUATIONS, `${interviewId}_q${questionIndex}`), {
      interviewId, userId, questionIndex,
      score: evaluation.score, grade: evaluation.grade,
      strengths: evaluation.strengths, weaknesses: evaluation.weaknesses,
      used_keywords: evaluation.used_keywords, missing_keywords: evaluation.missing_keywords,
      question_topic: evaluation.question_topic || '',
      question_category: evaluation.question_category || '',
      sub_scores: evaluation.sub_scores, rf_model: evaluation.rf_model,
      word_count: evaluation.word_count, sentiment: evaluation.sentiment,
      createdAt: serverTimestamp(),
    })
  } catch (e) { console.warn('[Firebase] saveEvaluation:', e.message) }
}

// ── DELETE ───────────────────────────────────────────────────────
export async function deleteInterview(id) {
  try { await deleteDoc(doc(db, Collections.INTERVIEWS, id)) } catch (e) { console.warn('[Firebase] delete:', e.message) }
  const store = getCache()
  store.interviews = (store.interviews || []).filter(i => i.id !== id)
  setCache(store)
}

// ── SYNC FALLBACKS (no await — reads local cache instantly) ───────
export function getInterviewSync(id) { return getCache().interviews?.find(i => i.id === id) || null }
export function getInterviewHistorySync(userId) { return getCache().interviews?.filter(i => i.userId === userId && i.status === 'completed') || [] }
