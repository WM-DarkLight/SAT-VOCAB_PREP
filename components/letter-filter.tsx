"use client"

import { Button } from "@/components/ui/button"

interface LetterFilterProps {
  letters: string[]
  selectedLetter: string | null
  onSelectLetter: (letter: string | null) => void
}

export function LetterFilter({ letters, selectedLetter, onSelectLetter }: LetterFilterProps) {
  return (
    <div className="flex flex-wrap gap-1 sm:gap-2 justify-center">
      <Button
        onClick={() => onSelectLetter(null)}
        variant={selectedLetter === null ? "default" : "outline"}
        size="sm"
        className="text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3"
      >
        All
      </Button>
      {letters.map((letter) => (
        <Button
          key={letter}
          onClick={() => onSelectLetter(letter)}
          variant={selectedLetter === letter ? "default" : "outline"}
          size="sm"
          className="text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3"
        >
          {letter}
        </Button>
      ))}
    </div>
  )
}
