import type { Avatar } from '../types/game'

export interface AvatarConfig {
  id: Avatar
  name: string
  emoji: string
  color: string
  questionPrefix: string[]
  guessPrefix: string[]
  winMessage: string
  loseMessage: string
}

export const AVATARS: AvatarConfig[] = [
  {
    id: 'genie',
    name: 'The Genie',
    emoji: '',
    color: '#7B2FBE',
    questionPrefix: [
      'The sands of time reveal...',
      'O master, I sense...',
      'The stars whisper to me...',
    ],
    guessPrefix: ['By the power of the lamp, I believe it is...'],
    winMessage: 'Your wish is my command! I knew it all along!',
    loseMessage: 'Even a genie can be stumped... you win this round!',
  },
  {
    id: 'detective',
    name: 'The Detective',
    emoji: '',
    color: '#2F4858',
    questionPrefix: [
      'Interesting... let me deduce...',
      'The evidence suggests...',
      'Elementary, my dear player...',
    ],
    guessPrefix: ['After careful deduction, I conclude it is...'],
    winMessage: 'Elementary! The case is closed.',
    loseMessage: 'Hmm. A most perplexing case. You have outsmarted me.',
  },
  {
    id: 'pirate',
    name: 'The Pirate',
    emoji: '',
    color: '#9A2B2B',
    questionPrefix: [
      'Arr, the seas whisper to me...',
      'Shiver me timbers, I sense...',
      'Me parrot tells me...',
    ],
    guessPrefix: ['By the black flag, I reckon it be...'],
    winMessage: 'Arr! The treasure be mine! I knew it all along!',
    loseMessage: 'Blimey! Ye be a cunning one... ye win this round!',
  },
  {
    id: 'wizard',
    name: 'The Wizard',
    emoji: '',
    color: '#8B4513',
    questionPrefix: [
      'Ahh, the ancient scrolls suggest...',
      'My crystal ball shows...',
      'The magic runes reveal...',
    ],
    guessPrefix: ['After consulting the grimoire, I believe it is...'],
    winMessage: 'Hocus pocus! My magic never fails!',
    loseMessage: 'Most unexpected! Your mind is a fortress I cannot breach.',
  },
  {
    id: 'jester',
    name: 'The Jester',
    emoji: '',
    color: '#CC3300',
    questionPrefix: [
      'Ooh ooh ooh! Tell me...',
      'Hehe, I bet I know...',
      'La la la, is it true that...',
    ],
    guessPrefix: ['*does a little spin* I think it is...'],
    winMessage: 'HAHAHA! I knew it! I always know!',
    loseMessage: 'Waaaaah! You tricked me! No fair!',
  },
]

export const getAvatar = (id: Avatar): AvatarConfig =>
  AVATARS.find((a) => a.id === id) || AVATARS[0]

export const getRandomPrefix = (prefixes: string[]): string =>
  prefixes[Math.floor(Math.random() * prefixes.length)]