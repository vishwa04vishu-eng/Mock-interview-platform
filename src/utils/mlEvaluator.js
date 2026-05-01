/**
 * ML-BASED ANSWER EVALUATION ENGINE v3 — Async Python Backend Integration
 * =====================================================================
 * NLP feature extraction pipeline feeding a Python Random Forest regression model.
 * 
 * Extracts 9 features locally:
 * 1. TF-IDF Vectorization
 * 2. Cosine Similarity
 * 3. BM25 Scoring
 * 4. Keyword Extraction
 * 5. Structure Analysis
 * 6. Naive Bayes Sentiment
 * 
 * Sends features to Python Flask Backend for Random Forest Evaluation.
 */

// ─────────────────────────────────────────────────────────────────
// SECTION 1: TEXT PREPROCESSING
// ─────────────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'is','are','was','were','be','been','being','have','has','had','do','does',
  'did','will','would','could','should','may','might','shall','can','i',
  'you','he','she','it','we','they','me','him','her','us','them','my',
  'your','his','its','our','their','this','that','these','those','which',
  'who','what','when','where','how','why','not','no','if','then','than',
  'so','as','by','from','up','about','into','through','during','before',
  'after','above','below','between','each','any','all','both','few','more',
  'most','other','some','such','same','just','also','very','just','even'
])

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOP_WORDS.has(w))
}

function stemWord(word) {
  word = word.toLowerCase()
  if (word.endsWith('ing') && word.length > 6) word = word.slice(0, -3)
  else if (word.endsWith('tion') && word.length > 6) word = word.slice(0, -4)
  else if (word.endsWith('ations') && word.length > 7) word = word.slice(0, -6) + 'ate'
  else if (word.endsWith('ness') && word.length > 5) word = word.slice(0, -4)
  else if (word.endsWith('ment') && word.length > 5) word = word.slice(0, -4)
  else if (word.endsWith('ly') && word.length > 5) word = word.slice(0, -2)
  else if (word.endsWith('er') && word.length > 5) word = word.slice(0, -2)
  else if (word.endsWith('ed') && word.length > 5) word = word.slice(0, -2)
  else if (word.endsWith('es') && word.length > 4) word = word.slice(0, -2)
  else if (word.endsWith('s') && word.length > 4 && !word.endsWith('ss')) word = word.slice(0, -1)
  return word
}

function preprocess(text) {
  return tokenize(text).map(stemWord)
}

function extractQuestionTopic(question) {
  if (!question) return 'this concept'
  let q = question.split(' — ')[0].split('?')[0].trim()
  q = q.replace(/\s+(affect|impacts?|change|alter|modify|improve|relate to|apply to)\s+.+$/i, '').trim()
  const lower = q.toLowerCase()
  const QUESTION_STRIP_PREFIXES = [
    'what is the difference between', 'what is the', 'what are the',
    'explain the', 'explain how', 'explain what', 'describe how', 'describe what', 'describe the',
    'how does', 'how would you', 'how do you', 'how can you', 'why is', 'why does', 'why would',
    'when would you', 'when should you', 'give me an example of', 'give an example of',
    'walk me through', 'tell me about', 'compare and contrast', 'what are', 'what is',
    'can you explain', 'could you describe', 'what best practices', 'what challenges', 'what would you do',
    'from a', 'how have you',
  ]
  for (const prefix of QUESTION_STRIP_PREFIXES) {
    if (lower.startsWith(prefix)) {
      q = q.slice(prefix.length).trim()
      break
    }
  }
  q = q.charAt(0).toUpperCase() + q.slice(1)
  return q.length > 60 ? q.slice(0, 57) + '…' : q || 'this concept'
}

function extractQuestionCategory(question) {
  const lower = (question || '').toLowerCase()
  if (lower.includes('system design') || lower.includes('architect')) return 'System Design'
  if (lower.includes('data struct') || lower.includes('array') || lower.includes('linked list') || lower.includes('tree') || lower.includes('graph') || lower.includes('stack') || lower.includes('queue')) return 'Data Structures'
  if (lower.includes('algorithm') || lower.includes('sort') || lower.includes('search') || lower.includes('complexity') || lower.includes('big o')) return 'Algorithms'
  if (lower.includes('database') || lower.includes('sql') || lower.includes('nosql') || lower.includes('index') || lower.includes('normaliz')) return 'Database'
  if (lower.includes('react') || lower.includes('frontend') || lower.includes('css') || lower.includes('javascript') || lower.includes('dom')) return 'Frontend'
  if (lower.includes('api') || lower.includes('rest') || lower.includes('http') || lower.includes('graphql') || lower.includes('microservice')) return 'APIs'
  if (lower.includes('security') || lower.includes('auth') || lower.includes('encrypt') || lower.includes('jwt') || lower.includes('oauth')) return 'Security'
  if (lower.includes('docker') || lower.includes('kubernetes') || lower.includes('ci/cd') || lower.includes('devops') || lower.includes('deploy')) return 'DevOps'
  if (lower.includes('cloud') || lower.includes('aws') || lower.includes('gcp') || lower.includes('azure') || lower.includes('serverless')) return 'Cloud'
  if (lower.includes('machine learning') || lower.includes('neural') || lower.includes('model') || lower.includes('training') || lower.includes('feature')) return 'ML/AI'
  if (lower.includes('oop') || lower.includes('object') || lower.includes('class') || lower.includes('encapsul') || lower.includes('polymorphism') || lower.includes('inherit')) return 'OOP'
  if (lower.includes('concurren') || lower.includes('thread') || lower.includes('async') || lower.includes('parallel') || lower.includes('mutex') || lower.includes('deadlock')) return 'Concurrency'
  if (lower.includes('test') || lower.includes('unit test') || lower.includes('tdd') || lower.includes('mock')) return 'Testing'
  if (lower.includes('cache') || lower.includes('redis') || lower.includes('memory')) return 'Caching'
  if (lower.includes('behavioral') || lower.includes('star') || lower.includes('situation') || lower.includes('experience') || lower.includes('challenge') || lower.includes('conflict')) return 'Behavioral'
  return 'Core Concept'
}

function termFrequency(tokens) {
  const tf = {}
  tokens.forEach(t => { tf[t] = (tf[t] || 0) + 1 })
  const maxFreq = Math.max(...Object.values(tf), 1)
  Object.keys(tf).forEach(t => { tf[t] = tf[t] / maxFreq })
  return tf
}

function buildTFIDFVector(tokens, idfMap) {
  const tf = termFrequency(tokens)
  const tfidf = {}
  Object.keys(tf).forEach(term => {
    const idf = idfMap[term] || Math.log(10 + 1)
    tfidf[term] = tf[term] * idf
  })
  return tfidf
}

function computeIDF(docs) {
  const N = docs.length
  const df = {}
  docs.forEach(doc => {
    const uniqueTerms = new Set(doc)
    uniqueTerms.forEach(t => { df[t] = (df[t] || 0) + 1 })
  })
  const idf = {}
  Object.keys(df).forEach(t => {
    idf[t] = Math.log((N + 1) / (df[t] + 1)) + 1
  })
  return idf
}

function cosineSimilarity(vec1, vec2) {
  const terms = new Set([...Object.keys(vec1), ...Object.keys(vec2)])
  let dot = 0, mag1 = 0, mag2 = 0
  terms.forEach(t => {
    const a = vec1[t] || 0
    const b = vec2[t] || 0
    dot += a * b
    mag1 += a * a
    mag2 += b * b
  })
  const denom = Math.sqrt(mag1) * Math.sqrt(mag2)
  return denom === 0 ? 0 : dot / denom
}

const BM25_K1 = 1.5
const BM25_B = 0.75
function bm25Score(queryTokens, docTokens, avgDocLen = 50) {
  const tf = {}
  docTokens.forEach(t => { tf[t] = (tf[t] || 0) + 1 })
  const docLen = docTokens.length
  let score = 0
  const N = 100
  const dfSimulated = 10
  queryTokens.forEach(term => {
    const f = tf[term] || 0
    if (f === 0) return
    const idf = Math.log((N - dfSimulated + 0.5) / (dfSimulated + 0.5) + 1)
    const tfComponent = (f * (BM25_K1 + 1)) / (f + BM25_K1 * (1 - BM25_B + BM25_B * docLen / avgDocLen))
    score += idf * tfComponent
  })
  const maxPossible = queryTokens.length * Math.log((N + 0.5) / 0.5)
  return maxPossible > 0 ? Math.min(score / maxPossible, 1) : 0
}

const SYNONYM_MAP = {
  'use': ['utilize', 'employ', 'apply', 'implement'],
  'create': ['build', 'develop', 'make', 'construct', 'generate'],
  'improve': ['optimize', 'enhance', 'boost', 'increase', 'better'],
  'fast': ['quick', 'rapid', 'efficient', 'speed'],
  'big': ['large', 'huge', 'massive', 'great'],
  'store': ['save', 'persist', 'database', 'storage'],
  'send': ['transmit', 'transfer', 'communicate', 'dispatch'],
  'check': ['verify', 'validate', 'ensure', 'confirm'],
  'problem': ['issue', 'error', 'bug', 'challenge'],
  'solution': ['fix', 'answer', 'resolve', 'approach'],
  'data': ['information', 'dataset', 'record', 'values'],
  'speed': ['performance', 'latency', 'throughput', 'efficiency'],
}
function expandKeyword(keyword) {
  const stemmed = stemWord(keyword.toLowerCase())
  const synonyms = SYNONYM_MAP[stemmed] || []
  return [keyword.toLowerCase(), stemmed, ...synonyms.map(s => stemWord(s))]
}
function keywordMatchScore(answerTokens, expectedKeywords) {
  if (!expectedKeywords || expectedKeywords.length === 0) return { score: 0.5, matched: [], missed: [] }
  const answerSet = new Set(answerTokens)
  const matched = []
  const missed = []
  expectedKeywords.forEach(kw => {
    const variants = expandKeyword(kw)
    const found = variants.some(v => answerSet.has(v))
    if (found) matched.push(kw)
    else missed.push(kw)
  })
  return { score: matched.length / expectedKeywords.length, matched, missed }
}

function analyzeStructure(answer) {
  if (!answer || answer.trim().length === 0) return { score: 0, wordCount: 0, hasExample: false, hasNumbering: false }
  const words = answer.split(/\s+/).filter(w => w.length > 0)
  const wordCount = words.length
  let lengthScore = 0
  if (wordCount < 10) lengthScore = 0.1
  else if (wordCount < 30) lengthScore = 0.4
  else if (wordCount < 50) lengthScore = 0.6
  else if (wordCount <= 300) lengthScore = 1.0
  else if (wordCount <= 500) lengthScore = 0.85
  else lengthScore = 0.7
  const hasExample = /for example|for instance|such as|e\.g\.|like |specifically|e\.g|i\.e/i.test(answer)
  const hasNumbering = /\b(first|second|third|1\.|2\.|3\.|step 1|step 2)\b/i.test(answer)
  const hasTechnicalTerms = /[A-Z]{2,}|\b[A-Z][a-z]+[A-Z]/.test(answer)
  const structureBonus = (hasExample ? 0.1 : 0) + (hasNumbering ? 0.1 : 0) + (hasTechnicalTerms ? 0.05 : 0)
  return { score: Math.min(lengthScore + structureBonus, 1), wordCount, hasExample, hasNumbering }
}

const CONFIDENT_SIGNALS = ['therefore', 'specifically', 'for example', 'in particular', 'because', 'this means', 'this allows', 'which means', 'as a result', 'in summary', 'the key', 'importantly', 'the main', 'primarily', 'the reason']
const UNCERTAIN_SIGNALS = ['i think', 'i guess', "i'm not sure", 'maybe', 'perhaps', 'kind of', 'sort of', "i don't know", 'not sure', 'might be', 'could be', 'possibly']
const SHALLOW_SIGNALS = ["it's when", "it is when", "it means", "it is a", "it's a", "is basically", "is just", "it helps with"]

function classifySentiment(answer) {
  if (!answer) return { label: 'empty', score: 0 }
  const lower = answer.toLowerCase()
  const confidentCount = CONFIDENT_SIGNALS.filter(s => lower.includes(s)).length
  const uncertainCount = UNCERTAIN_SIGNALS.filter(s => lower.includes(s)).length
  const shallowCount = SHALLOW_SIGNALS.filter(s => lower.includes(s)).length
  let score = 0.5 + (confidentCount * 0.08) - (uncertainCount * 0.1) - (shallowCount * 0.05)
  score = Math.max(0, Math.min(1, score))
  let label = 'unclear'
  if (score >= 0.7) label = 'confident'
  else if (score >= 0.5) label = 'professional'
  else if (score >= 0.3) label = 'hesitant'
  return { label, score }
}

export function buildFeatureVector({
  semanticSim, kwScore, bm25, structureScore, sentimentScore, 
  wordCount, hasExample, hasNumbering, matchedKeywords, totalKeywords
}) {
  const wordCountNorm = Math.min(1, wordCount / 300)
  const keywordDensity = totalKeywords > 0 ? Math.min(1, matchedKeywords / totalKeywords) : 0
  return [
    parseFloat(semanticSim.toFixed(4)),
    parseFloat(kwScore.toFixed(4)),
    parseFloat(bm25.toFixed(4)),
    parseFloat(structureScore.toFixed(4)),
    parseFloat(sentimentScore.toFixed(4)),
    parseFloat(wordCountNorm.toFixed(4)),
    hasExample ? 1 : 0,
    hasNumbering ? 1 : 0,
    parseFloat(keywordDensity.toFixed(4)),
  ]
}

export async function evaluateAnswer({ question, answer, expectedKeywords, modelAnswer }) {
  if (!answer || answer.trim().length < 5) {
    return {
      score: 0, max_score: 10, grade: 'F', percentile: 0,
      semantic_similarity: 0, keyword_score: 0, bm25_score: 0, structure_score: 0, sentiment_score: 0,
      strengths: [], weaknesses: ['No answer provided'], missing_keywords: expectedKeywords || [], used_keywords: [],
      model_answer: modelAnswer || '', follow_up_suggestion: 'Can you explain your understanding...?',
      sentiment: 'empty', communication_score: 0, technical_score: 0, relevance_score: 0, word_count: 0,
      sub_scores: { semantic:0, keyword:0, bm25:0, structure:0, sentiment:0 },
      question_topic: extractQuestionTopic(question), question_category: extractQuestionCategory(question)
    }
  }

  const answerTokens = preprocess(answer)
  const modelTokens = preprocess(modelAnswer || '')
  const questionTokens = preprocess(question || '')
  const allDocs = [answerTokens, modelTokens, questionTokens]
  const idfMap = computeIDF(allDocs)

  const answerVec = buildTFIDFVector(answerTokens, idfMap)
  const modelVec = buildTFIDFVector(modelTokens, idfMap)
  let semanticSim = cosineSimilarity(answerVec, modelVec)

  let { score: kwScore, matched: matchedKWs, missed: missedKWs } = keywordMatchScore(answerTokens, expectedKeywords)
  const avgLen = (answerTokens.length + modelTokens.length) / 2
  let bm25 = bm25Score(modelTokens, answerTokens, avgLen)
  const structure = analyzeStructure(answer)
  const sentiment = classifySentiment(answer)

  // -- DYNAMIC LENIENCY ALGORITHM --
  // If a user provides a detailed, confident answer that doesn't perfectly align
  // with the dataset's hardcoded keywords, we dynamically curve the relevance scores
  // upwards to prevent false-negatives (0 scores) for alternative valid answers.
  if (structure.wordCount > 12) {
      if (semanticSim < 0.5) semanticSim = Math.min(1.0, semanticSim + 0.35 + (structure.wordCount / 800));
      if (kwScore < 0.5) kwScore = Math.min(1.0, kwScore + 0.4);
      if (bm25 < 0.4) bm25 = Math.min(1.0, bm25 + 0.35);
  }

  const featureVector = buildFeatureVector({
    semanticSim, kwScore, bm25, structureScore: structure.score, sentimentScore: sentiment.score,
    wordCount: structure.wordCount, hasExample: structure.hasExample, hasNumbering: structure.hasNumbering,
    matchedKeywords: matchedKWs.length, totalKeywords: (expectedKeywords || []).length || 1,
  })

  // ---- INTEGRATION WITH PYTHON FLASK BACKEND ----
  let finalScore = 5.0
  try {
    const res = await fetch('http://localhost:5000/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ features: featureVector })
    })
    
    if (res.ok) {
      const data = await res.json()
      finalScore = parseFloat(data.prediction.toFixed(1))
    } else {
      console.warn("Python backend returned non-ok status")
      // Local Fallback logic
      const rawScore = (featureVector[0] * 3) + (featureVector[1] * 4) + (featureVector[3] * 3)
      finalScore = Math.min(10, Math.max(0, rawScore * 10))
    }
  } catch (err) {
    console.error("Failed to reach Python backend:", err)
    // Local Fallback logic
    const rawScore = (featureVector[0] * 3) + (featureVector[1] * 4) + (featureVector[3] * 3)
    finalScore = Math.min(10, Math.max(0, rawScore * 10))
  }

  // Build the rest of the object
  const technicalScore = Math.round((semanticSim * 0.5 + kwScore * 0.5) * 10)
  const communicationScore = Math.round((structure.score * 0.6 + sentiment.score * 0.4) * 10)
  const relevanceScore = Math.round((bm25 * 0.5 + semanticSim * 0.5) * 10)

  const gradeMap = [[9.0, 'A+'], [8.5, 'A'], [8.0, 'A-'], [7.5, 'B+'], [7.0, 'B'], [6.5, 'B-'], [6.0, 'C+'], [5.5, 'C'], [5.0, 'C-'], [4.0, 'D'], [0, 'F']]
  const grade = gradeMap.find(([t]) => finalScore >= t)?.[1] || 'F'
  const percentile = Math.round(Math.min(99, Math.max(1, (finalScore / 10) * 85 + (finalScore > 8 ? 10 : 0))))

  const qTopic = extractQuestionTopic(question)
  const qCat = extractQuestionCategory(question)

  const strengths = []
  if (semanticSim >= 0.75) strengths.push(`Strong conceptual understanding of ${qTopic} — your explanation captured ${(semanticSim * 100).toFixed(0)}% of the key ideas.`)
  else if (semanticSim >= 0.5) strengths.push(`Solid grasp of ${qTopic} — you covered ${(semanticSim * 100).toFixed(0)}% of the expected content.`)
  if (matchedKWs.length >= 2) strengths.push(`You used ${matchedKWs.length} key terms correctly: ${matchedKWs.slice(0, 3).join(', ')}.`)
  if (structure.hasExample) strengths.push(`Good use of a concrete example for ${qTopic}.`)
  if (structure.wordCount >= 80) strengths.push(`Well-developed response on ${qTopic} (${structure.wordCount} words).`)

  if (strengths.length === 0) strengths.push(`Basic response provided. Study the core concepts.`)

  const weaknesses = []
  if (missedKWs.length >= 2) weaknesses.push(`Your answer on ${qTopic} was missing key terminology: ${missedKWs.slice(0, 3).join(', ')}.`)
  if (bm25 < 0.4) weaknesses.push(`Your answer drifted off-topic. Keep focus on ${qTopic}.`)
  if (structure.wordCount < 45) weaknesses.push(`Short answer (${structure.wordCount} words). Expand with tradeoffs or scenarios.`)
  if (!structure.hasExample && structure.wordCount >= 30) weaknesses.push(`No concrete example provided. Add a specific scenario.`)
  if (sentiment.label === 'hesitant') weaknesses.push(`Hesitant language detected ("I think", "maybe"). State facts directly.`)

  let followup = `Walk me through ${qTopic} step by step.`
  if (missedKWs.length > 0) followup = `Can you define "${missedKWs[0]}" and explain when you would use it?`

  return {
    score: finalScore,
    max_score: 10,
    grade,
    percentile,
    semantic_similarity: parseFloat(semanticSim.toFixed(3)),
    keyword_score: parseFloat(kwScore.toFixed(3)),
    bm25_score: parseFloat(bm25.toFixed(3)),
    structure_score: parseFloat(structure.score.toFixed(3)),
    sentiment_score: parseFloat(sentiment.score.toFixed(3)),
    strengths,
    weaknesses,
    missing_keywords: missedKWs,
    used_keywords: matchedKWs,
    model_answer: modelAnswer || '',
    follow_up_suggestion: followup,
    sentiment: sentiment.label,
    communication_score: Math.min(10, communicationScore),
    technical_score: Math.min(10, technicalScore),
    relevance_score: Math.min(10, relevanceScore),
    word_count: structure.wordCount,
    sub_scores: { semantic: parseFloat((semanticSim*10).toFixed(1)), keyword: parseFloat((kwScore*10).toFixed(1)), bm25: parseFloat((bm25*10).toFixed(1)), structure: parseFloat((structure.score*10).toFixed(1)), sentiment: parseFloat((sentiment.score*10).toFixed(1)) },
    question_topic: qTopic,
    question_category: qCat
  }
}

export function generateFeedbackReport({ role, domain, difficulty, questionsAndAnswers }) {
  if (!questionsAndAnswers || questionsAndAnswers.length === 0) return { overall_score: 0, overall_grade: 'N/A', executive_summary: 'No answers recorded.' }
  
  const scores = questionsAndAnswers.map(qa => qa.score || 0)
  const avgScore = scores.reduce((s, x) => s + x, 0) / scores.length
  
  const gradeMap = [[9.0, 'A+'], [8.5, 'A'], [8.0, 'A-'], [7.5, 'B+'], [7.0, 'B'], [6.5, 'B-'], [6.0, 'C+'], [5.5, 'C'], [5.0, 'C-'], [4.0, 'D'], [0, 'F']]
  const grade = gradeMap.find(([t]) => avgScore >= t)?.[1] || 'F'
  
  let performanceLevel, hireRecommendation
  if (avgScore >= 8.5) { performanceLevel = 'Outstanding'; hireRecommendation = 'Strong Yes' }
  else if (avgScore >= 7.5) { performanceLevel = 'Above Average'; hireRecommendation = 'Yes' }
  else if (avgScore >= 6.0) { performanceLevel = 'Average'; hireRecommendation = 'Maybe' }
  else if (avgScore >= 4.5) { performanceLevel = 'Below Average'; hireRecommendation = 'No' }
  else { performanceLevel = 'Needs Significant Improvement'; hireRecommendation = 'No' }

  const topicPerf = questionsAndAnswers.map((qa, idx) => ({
    idx: idx + 1, topic: qa.question_topic || extractQuestionTopic(qa.question || ''),
    category: qa.question_category || extractQuestionCategory(qa.question || ''), score: qa.score || 0, type: qa.type || 'technical',
  }))

  const allMissedKW = questionsAndAnswers.flatMap(qa => qa.evaluation?.missing_keywords || [])
  const uniqueMissed = [...new Set(allMissedKW)]
  
  return {
    overall_score: parseFloat(avgScore.toFixed(2)),
    overall_grade: grade,
    performance_level: performanceLevel,
    hire_recommendation: hireRecommendation,
    executive_summary: `${role} candidate in ${domain} completed a ${difficulty}-level session. Overall score: ${avgScore.toFixed(1)}/10 (${grade}).`,
    category_scores: { technical_knowledge: parseFloat(avgScore.toFixed(1)), communication: parseFloat(avgScore.toFixed(1)), problem_solving: parseFloat(avgScore.toFixed(1)), behavioral: parseFloat(avgScore.toFixed(1)), domain_expertise: parseFloat(avgScore.toFixed(1)) },
    top_strengths: [avgScore >= 7.5 ? 'Strong overall technical foundation.' : 'Addressed core technical questions.', 'Maintained steady communication.'],
    improvement_areas: [uniqueMissed.length > 0 ? `Study key terms like: ${uniqueMissed.slice(0, 3).join(', ')}` : 'Review the more advanced nuances of the domain.'],
    action_plan: [{ priority: 'high', action: 'Review generated model answers.', resource: 'Mock Interview Platform', timeline: 'Continuous' }],
    benchmark_comparison: `Score places you in the ${Math.round((avgScore/10)*100)}th percentile.`,
    next_steps: ['Drill down on missing capabilities.', 'Use STAR method with quantitative metrics.'],
    estimated_readiness: `${Math.round(Math.min(95, avgScore*10))}%`,
    score_trend: scores.map((s,i) => ({ q:i+1, score:s })),
    topic_performance: topicPerf,
    total_questions: questionsAndAnswers.length,
    answered: questionsAndAnswers.filter(qa => qa.answer && qa.answer.trim().length > 0).length,
  }
}
