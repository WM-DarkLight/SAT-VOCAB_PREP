export interface StudySession {
  wordId: string
  word: string
  lastReviewedAt: number
  reviewCount: number
  difficulty: "easy" | "medium" | "hard"
  nextReviewAt: number
}

export interface StudyStats {
  totalReviewed: number
  masteredWords: number
  learningWords: number
  newWords: number
}

// Spaced repetition intervals (in milliseconds)
const INTERVALS = {
  new: 1 * 24 * 60 * 60 * 1000, // 1 day
  easy: 7 * 24 * 60 * 60 * 1000, // 7 days
  medium: 3 * 24 * 60 * 60 * 1000, // 3 days
  hard: 1 * 24 * 60 * 60 * 1000, // 1 day
}

export function initializeStudySession(word: string): StudySession {
  return {
    wordId: word.toLowerCase().replace(/\s+/g, "-"),
    word,
    lastReviewedAt: 0,
    reviewCount: 0,
    difficulty: "new",
    nextReviewAt: Date.now(),
  }
}

export function updateStudySession(session: StudySession, difficulty: "easy" | "medium" | "hard"): StudySession {
  const now = Date.now()
  const interval = INTERVALS[difficulty]

  return {
    ...session,
    lastReviewedAt: now,
    reviewCount: session.reviewCount + 1,
    difficulty,
    nextReviewAt: now + interval,
  }
}

export function getStudyStats(sessions: StudySession[]): StudyStats {
  const now = Date.now()
  const masteredWords = sessions.filter((s) => s.difficulty === "easy" && s.reviewCount >= 3).length
  const learningWords = sessions.filter(
    (s) => s.difficulty === "medium" || (s.difficulty === "easy" && s.reviewCount < 3),
  ).length
  const newWords = sessions.filter((s) => s.reviewCount === 0).length

  return {
    totalReviewed: sessions.filter((s) => s.reviewCount > 0).length,
    masteredWords,
    learningWords,
    newWords,
  }
}

export function getWordsForReview(sessions: StudySession[]): StudySession[] {
  const now = Date.now()
  return sessions.filter((s) => s.nextReviewAt <= now).sort((a, b) => a.nextReviewAt - b.nextReviewAt)
}

export function saveStudySessions(sessions: StudySession[]): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("sat-study-sessions", JSON.stringify(sessions))
  }
}

export function loadStudySessions(): StudySession[] {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem("sat-study-sessions")
    return data ? JSON.parse(data) : []
  }
  return []
}
