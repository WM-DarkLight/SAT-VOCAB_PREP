"use client"

import { useState, useMemo, useEffect } from "react"
import { vocabularyData, getAllLetters, getTotalWords, getWordsByLetter } from "@/lib/vocabulary-data"
import { vocabularyData2, getAllLetters2, getTotalWords2, getWordsByLetter2 } from "@/lib/vocabulary-data2"
import { Flashcard } from "@/components/flashcard"
import { LetterFilter } from "@/components/letter-filter"
import { QuizMode } from "@/components/quiz-mode"
import { QuizResults } from "@/components/quiz-results"
import { Button } from "@/components/ui/button"
import {
  loadStudySessions,
  saveStudySessions,
  initializeStudySession,
  updateStudySession,
  getStudyStats,
  getWordsForReview,
  type StudySession,
} from "@/lib/spaced-repetition"

type Mode = "flashcard" | "quiz" | "spaced-repetition"
type QuizState = "idle" | "active" | "results"

export default function Home() {
  const [mode, setMode] = useState<Mode>("flashcard")
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [quizState, setQuizState] = useState<QuizState>("idle")
  const [quizScore, setQuizScore] = useState(0)
  const [quizTotal, setQuizTotal] = useState(0)
  const [studySessions, setStudySessions] = useState<StudySession[]>([])

  const allVocabulary = useMemo(() => [...vocabularyData, ...vocabularyData2], [])

  const letters = useMemo(() => {
    const allLetters = new Set([...getAllLetters(), ...getAllLetters2()])
    return Array.from(allLetters).sort()
  }, [])

  // Load study sessions on mount
  useEffect(() => {
    const sessions = loadStudySessions()
    setStudySessions(sessions)
  }, [])

  const filteredCards = useMemo(() => {
    if (selectedLetter === null) {
      return allVocabulary
    }
    const fromData1 = getWordsByLetter(selectedLetter)
    const fromData2 = getWordsByLetter2(selectedLetter)
    return [...fromData1, ...fromData2]
  }, [selectedLetter, allVocabulary])

  const handleNext = () => {
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleLetterChange = (letter: string | null) => {
    setSelectedLetter(letter)
    setCurrentIndex(0)
  }

  const handleDifficulty = (difficulty: "easy" | "medium" | "hard") => {
    const word = filteredCards[currentIndex]
    const existingSession = studySessions.find((s) => s.word === word.word)

    let updatedSession: StudySession
    if (existingSession) {
      updatedSession = updateStudySession(existingSession, difficulty)
    } else {
      const newSession = initializeStudySession(word.word)
      updatedSession = updateStudySession(newSession, difficulty)
    }

    const updatedSessions = studySessions.filter((s) => s.word !== word.word)
    updatedSessions.push(updatedSession)
    setStudySessions(updatedSessions)
    saveStudySessions(updatedSessions)

    handleNext()
  }

  const handleStartQuiz = () => {
    setQuizState("active")
  }

  const handleQuizComplete = (score: number, total: number) => {
    setQuizScore(score)
    setQuizTotal(total)
    setQuizState("results")
  }

  const handleRetryQuiz = () => {
    setQuizState("active")
  }

  const handleExitQuiz = () => {
    setQuizState("idle")
    setMode("flashcard")
  }

  const studyStats = getStudyStats(studySessions)
  const wordsForReview = getWordsForReview(studySessions)

  return (
    <main className="min-h-screen bg-background">
      <div className="w-full px-3 py-4 sm:px-6 sm:py-8 md:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header - compact on mobile */}
          <div className="text-center mb-4 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1 sm:mb-2">SAT Vocabulary</h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Master {getTotalWords() + getTotalWords2()} essential words
            </p>
          </div>

          {/* Mode buttons - compact and responsive */}
          <div className="flex gap-2 justify-center mb-4 sm:mb-6 flex-wrap">
            <Button
              onClick={() => {
                setMode("flashcard")
                setQuizState("idle")
              }}
              variant={mode === "flashcard" ? "default" : "outline"}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Flashcards
            </Button>
            <Button
              onClick={() => {
                setMode("quiz")
                setQuizState("idle")
              }}
              variant={mode === "quiz" ? "default" : "outline"}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Quiz
            </Button>
            <Button
              onClick={() => {
                setMode("spaced-repetition")
                setCurrentIndex(0)
              }}
              variant={mode === "spaced-repetition" ? "default" : "outline"}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Spaced Rep
            </Button>
          </div>

          {/* Stats grid - compact on mobile */}
          {mode === "spaced-repetition" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
              <div className="bg-muted p-2 sm:p-4 rounded-lg text-center">
                <div className="text-lg sm:text-2xl font-bold text-primary">{studyStats.totalReviewed}</div>
                <div className="text-xs text-muted-foreground">Reviewed</div>
              </div>
              <div className="bg-muted p-2 sm:p-4 rounded-lg text-center">
                <div className="text-lg sm:text-2xl font-bold text-green-600">{studyStats.masteredWords}</div>
                <div className="text-xs text-muted-foreground">Mastered</div>
              </div>
              <div className="bg-muted p-2 sm:p-4 rounded-lg text-center">
                <div className="text-lg sm:text-2xl font-bold text-yellow-600">{studyStats.learningWords}</div>
                <div className="text-xs text-muted-foreground">Learning</div>
              </div>
              <div className="bg-muted p-2 sm:p-4 rounded-lg text-center">
                <div className="text-lg sm:text-2xl font-bold text-blue-600">{studyStats.newWords}</div>
                <div className="text-xs text-muted-foreground">New</div>
              </div>
            </div>
          )}

          {/* Letter filter - compact on mobile */}
          {mode !== "quiz" && (
            <div className="mb-4 sm:mb-6">
              <LetterFilter letters={letters} selectedLetter={selectedLetter} onSelectLetter={handleLetterChange} />
            </div>
          )}

          {/* Quiz start screen */}
          {mode === "quiz" && quizState === "idle" && (
            <div className="text-center">
              <p className="text-sm sm:text-base text-muted-foreground mb-4">Test your knowledge!</p>
              <Button onClick={handleStartQuiz} className="w-full sm:w-auto">
                Start Quiz ({filteredCards.length} Q)
              </Button>
            </div>
          )}

          {/* Quiz active */}
          {mode === "quiz" && quizState === "active" && (
            <QuizMode words={filteredCards} onComplete={handleQuizComplete} onExit={handleExitQuiz} />
          )}

          {/* Quiz results */}
          {mode === "quiz" && quizState === "results" && (
            <QuizResults score={quizScore} total={quizTotal} onRetry={handleRetryQuiz} onExit={handleExitQuiz} />
          )}

          {/* Flashcard mode */}
          {mode === "flashcard" && filteredCards.length > 0 && (
            <Flashcard
              word={filteredCards[currentIndex]}
              onNext={handleNext}
              onPrevious={handlePrevious}
              currentIndex={currentIndex}
              totalCards={filteredCards.length}
            />
          )}

          {/* Spaced repetition mode */}
          {mode === "spaced-repetition" && filteredCards.length > 0 && (
            <div className="flex flex-col items-center justify-center gap-4 sm:gap-6">
              <div className="text-xs sm:text-sm text-muted-foreground">
                Card {currentIndex + 1} of {filteredCards.length}
              </div>

              <div className="w-full max-w-2xl flex flex-col items-center justify-center p-4 sm:p-8 bg-card border rounded-lg min-h-64 sm:min-h-80">
                <div className="text-center w-full">
                  <div className="text-xs sm:text-sm text-muted-foreground mb-2">Word</div>
                  <div className="text-3xl sm:text-5xl font-bold text-primary mb-2 sm:mb-4 break-words">
                    {filteredCards[currentIndex].word}
                  </div>
                  <div className="text-xs sm:text-sm text-muted-foreground mb-4">
                    {filteredCards[currentIndex].partOfSpeech}
                  </div>
                  <div className="text-lg sm:text-2xl font-semibold text-primary mb-4 sm:mb-6 mt-4 sm:mt-8">
                    {filteredCards[currentIndex].definition}
                  </div>
                  <div className="text-xs sm:text-sm text-muted-foreground mb-2 border-t pt-3 sm:pt-4">Example:</div>
                  <div className="text-xs sm:text-sm italic text-foreground">{filteredCards[currentIndex].example}</div>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap justify-center w-full">
                <Button
                  onClick={() => handleDifficulty("hard")}
                  variant="outline"
                  className="border-red-500 text-red-600 text-xs sm:text-sm flex-1 sm:flex-none"
                >
                  Hard
                </Button>
                <Button
                  onClick={() => handleDifficulty("medium")}
                  variant="outline"
                  className="border-yellow-500 text-yellow-600 text-xs sm:text-sm flex-1 sm:flex-none"
                >
                  Medium
                </Button>
                <Button
                  onClick={() => handleDifficulty("easy")}
                  className="bg-green-600 hover:bg-green-700 text-xs sm:text-sm flex-1 sm:flex-none"
                >
                  Easy
                </Button>
              </div>

              {wordsForReview.length > 0 && (
                <div className="text-xs sm:text-sm text-muted-foreground">
                  {wordsForReview.length} word{wordsForReview.length !== 1 ? "s" : ""} ready for review
                </div>
              )}
            </div>
          )}

          {filteredCards.length === 0 && mode !== "quiz" && (
            <div className="text-center text-sm text-muted-foreground">No words found for this letter.</div>
          )}

          <div className="mt-6 sm:mt-12 text-center text-xs sm:text-sm text-muted-foreground">
            <p>
              Showing {filteredCards.length} word{filteredCards.length !== 1 ? "s" : ""} from{" "}
              {selectedLetter ? `letter ${selectedLetter}` : "all letters"}
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
