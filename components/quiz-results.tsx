"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface QuizResultsProps {
  score: number
  total: number
  onRetry: () => void
  onExit: () => void
}

export function QuizResults({ score, total, onRetry, onExit }: QuizResultsProps) {
  const percentage = Math.round((score / total) * 100)

  const getGrade = () => {
    if (percentage >= 90) return { grade: "A", message: "Excellent work!" }
    if (percentage >= 80) return { grade: "B", message: "Great job!" }
    if (percentage >= 70) return { grade: "C", message: "Good effort!" }
    if (percentage >= 60) return { grade: "D", message: "Keep practicing!" }
    return { grade: "F", message: "Study more and try again!" }
  }

  const { grade, message } = getGrade()

  return (
    <div className="flex flex-col items-center justify-center gap-6">
      <Card className="w-full max-w-2xl p-12 text-center">
        <div className="mb-8">
          <div className="text-6xl font-bold text-primary mb-4">{grade}</div>
          <div className="text-2xl font-semibold mb-2">{message}</div>
          <div className="text-4xl font-bold text-muted-foreground mb-4">
            {score} / {total}
          </div>
          <div className="text-lg text-muted-foreground">{percentage}% Correct</div>
        </div>

        <div className="w-full bg-muted rounded-full h-3 mb-8">
          <div className="bg-primary h-3 rounded-full transition-all" style={{ width: `${percentage}%` }} />
        </div>

        <div className="space-y-3">
          <Button onClick={onRetry} className="w-full">
            Retry Quiz
          </Button>
          <Button onClick={onExit} variant="outline" className="w-full bg-transparent">
            Back to Flashcards
          </Button>
        </div>
      </Card>
    </div>
  )
}
