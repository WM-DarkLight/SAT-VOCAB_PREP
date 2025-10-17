"use client"

import { useState } from "react"
import type { VocabularyWord } from "@/lib/vocabulary-data"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface FlashcardProps {
  word: VocabularyWord
  onNext: () => void
  onPrevious: () => void
  currentIndex: number
  totalCards: number
}

export function Flashcard({ word, onNext, onPrevious, currentIndex, totalCards }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  return (
    <div className="flex flex-col items-center justify-center gap-4 sm:gap-6">
      <div className="text-xs sm:text-sm text-muted-foreground">
        Card {currentIndex + 1} of {totalCards}
      </div>

      <Card
        className="w-full max-w-2xl min-h-64 sm:min-h-80 flex flex-col items-center justify-center p-4 sm:p-8 cursor-pointer transition-all hover:shadow-lg"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className="text-center w-full">
          {!isFlipped ? (
            <div>
              <div className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-4">Word</div>
              <div className="text-3xl sm:text-5xl font-bold text-primary mb-2 sm:mb-4 break-words">{word.word}</div>
              <div className="text-xs sm:text-sm text-muted-foreground">{word.partOfSpeech}</div>
              <div className="text-xs text-muted-foreground mt-6 sm:mt-8">Click to reveal</div>
            </div>
          ) : (
            <div>
              <div className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-4">Definition</div>
              <div className="text-lg sm:text-2xl font-semibold text-primary mb-4 sm:mb-6">{word.definition}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-4 border-t pt-3 sm:pt-4">
                Example:
              </div>
              <div className="text-xs sm:text-sm italic text-foreground">{word.example}</div>
              <div className="text-xs text-muted-foreground mt-6 sm:mt-8">Click to see word</div>
            </div>
          )}
        </div>
      </Card>

      <div className="flex gap-2 w-full sm:w-auto">
        <Button
          onClick={onPrevious}
          disabled={currentIndex === 0}
          variant="outline"
          size="sm"
          className="flex-1 sm:flex-none text-xs sm:text-sm bg-transparent"
        >
          Previous
        </Button>
        <Button
          onClick={onNext}
          disabled={currentIndex === totalCards - 1}
          size="sm"
          className="flex-1 sm:flex-none text-xs sm:text-sm"
        >
          Next
        </Button>
      </div>
    </div>
  )
}
