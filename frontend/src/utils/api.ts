import axios from 'axios'
import type { Avatar, GameSession, AnswerResponse } from '../types/game'

const BASE_URL = ''

export const api = {
  startGame: async (avatar: Avatar): Promise<GameSession> => {
    const res = await axios.post(`${BASE_URL}/game/start`, { avatar })
    return res.data
  },

  answerQuestion: async (
    sessionId: string,
    attribute: string,
    answer: string
  ): Promise<AnswerResponse> => {
    const res = await axios.post(`${BASE_URL}/game/${sessionId}/answer`, { attribute, answer })
    return res.data
  },

  back: async (sessionId: string): Promise<AnswerResponse> => {
    const res = await axios.post(`${BASE_URL}/game/${sessionId}/back`)
    return res.data
  },

  reject: async (sessionId: string): Promise<AnswerResponse> => {
    const res = await axios.post(`${BASE_URL}/game/${sessionId}/reject`)
    return res.data
  },

  learn: async (sessionId: string, name: string): Promise<void> => {
    await axios.post(`${BASE_URL}/game/${sessionId}/learn`, { name })
  },

  guessResult: async (sessionId: string, correct: boolean): Promise<void> => {
    await axios.post(`${BASE_URL}/game/${sessionId}/guess_result`, { correct })
  },

  giveUp: async (sessionId: string): Promise<void> => {
    await axios.post(`${BASE_URL}/game/${sessionId}/give_up`)
  },
}
