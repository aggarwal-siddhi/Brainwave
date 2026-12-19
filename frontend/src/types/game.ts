export type Avatar = 'genie' | 'detective' | 'pirate' | 'wizard' | 'jester'

export type AnswerType = 'yes' | 'no' | 'maybe' | 'dont_know'

export type NextAction =
  | { type: 'question'; attribute: string; question: string }
  | { type: 'guess'; character: string }
  | { type: 'give_up' }

export interface GameSession {
  session_id: string
  avatar: Avatar
  next: NextAction
}

export interface AnswerResponse {
  session_id: string
  candidates_left: number
  next: NextAction
}

export interface GameState {
  sessionId: string | null
  avatar: Avatar | null
  currentQuestion: string | null
  currentAttribute: string | null
  questionCount: number
  status: 'idle' | 'playing' | 'guessing' | 'won' | 'lost' | 'given_up'
  guess: string | null
  guessImage: string | null
  guessDescription: string | null
}
