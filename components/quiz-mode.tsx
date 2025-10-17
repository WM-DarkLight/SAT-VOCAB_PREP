"use client"

import { useState, useMemo } from "react"
import type { VocabularyWord } from "@/lib/vocabulary-data"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface QuizModeProps {
  words: VocabularyWord[]
  onComplete: (score: number, total: number) => void
  onExit: () => void
}

export function QuizMode({ words, onComplete, onExit }: QuizModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [answered, setAnswered] = useState(false)

  const shuffledWords = useMemo(() => {
    return [...words].sort(() => Math.random() - 0.5)
  }, [words])

  const currentWord = shuffledWords[currentIndex]

  const generateOptions = () => {
    const correct = currentWord.definition
    const allDefinitions = shuffledWords.map((w) => w.definition)
    const wrongOptions = allDefinitions.filter((d) => d !== correct).slice(0, 3)

    const options = [correct, ...wrongOptions].sort(() => Math.random() - 0.5)
    return options
  }

  const options = useMemo(() => generateOptions(), [currentIndex, shuffledWords])

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer)
    setAnswered(true)

    if (answer === currentWord.definition) {
      setScore(score + 1)
    }
  }

  const handleNext = () => {
    if (currentIndex < shuffledWords.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setSelectedAnswer(null)
      setAnswered(false)
    } else {
      onComplete(score + (selectedAnswer === currentWord.definition ? 1 : 0), shuffledWords.length)
    }
  }

  const isCorrect = selectedAnswer === currentWord.definition

  return (
    <div className="flex flex-col items-center justify-center gap-3 sm:gap-6">
      <div className="flex justify-between items-center w-full max-w-2xl gap-2">
        <div className="text-xs sm:text-sm text-muted-foreground">
          Q {currentIndex + 1}/{shuffledWords.length}
        </div>
        <Button onClick={onExit} variant="outline" size="sm" className="text-xs sm:text-sm bg-transparent">
          Exit
        </Button>
      </div>

      <Card className="w-full max-w-2xl p-3 sm:p-8">
        <div className="text-center mb-4 sm:mb-8">
          <div className="text-xs sm:text-sm text-muted-foreground mb-1 sm:mb-2">Definition of:</div>
          <div className="text-2xl sm:text-4xl font-bold text-primary break-words">{currentWord.word}</div>
          <div className="text-xs sm:text-sm text-muted-foreground mt-1 sm:mt-2">{currentWord.partOfSpeech}</div>
        </div>

        <div className="space-y-2 sm:space-y-3">
          {options.map((option, index) => (
            <button
              key={index}
              onClick={() => !answered && handleAnswer(option)}
              disabled={answered}
              className={`w-full p-2 sm:p-4 text-left rounded-lg border-2 transition-all text-xs sm:text-sm ${
                !answered
                  ? "border-border hover:border-primary cursor-pointer"
                  : selectedAnswer === option
                    ? isCorrect
                      ? "border-green-500 bg-green-50"
                      : "border-red-500 bg-red-50"
                    : option === currentWord.definition
                      ? "border-green-500 bg-green-50"
                      : "border-border"
              }`}
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <div
                  className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    selectedAnswer === option
                      ? isCorrect
                        ? "border-green-500 bg-green-500"
                        : "border-red-500 bg-red-500"
                      : option === currentWord.definition && answered
                        ? "border-green-500 bg-green-500"
                        : "border-border"
                  }`}
                >
                  {selectedAnswer === option && <span className="text-white text-xs">{isCorrect ? "✓" : "✗"}</span>}
                  {option === currentWord.definition && answered && selectedAnswer !== option && (
                    <span className="text-white text-xs">✓</span>
                  )}
                </div>
                <span className="line-clamp-2">{option}</span>
              </div>
            </button>
          ))}
        </div>

        {answered && (
          <div className="mt-3 sm:mt-6 p-2 sm:p-4 bg-muted rounded-lg">
            <div className="text-xs sm:text-sm text-muted-foreground mb-1 sm:mb-2">Example:</div>
            <div className="text-xs sm:text-sm italic">{currentWord.example}</div>
          </div>
        )}
      </Card>

      {answered && (
        <Button onClick={handleNext} className="w-full sm:w-auto text-xs sm:text-sm">
          {currentIndex === shuffledWords.length - 1 ? "Finish" : "Next"}
        </Button>
      )}

      <div className="text-xs sm:text-sm text-muted-foreground">
        Score: {score + (answered && isCorrect ? 1 : 0)} / {currentIndex + (answered ? 1 : 0)}
      </div>
    </div>
  )
}
