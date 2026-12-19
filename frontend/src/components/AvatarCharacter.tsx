import type { Avatar } from '../types/game'
import AvatarGenie from './AvatarGenie'
import AvatarDetective from './AvatarDetective'
import LiveAvatar from './LiveAvatar'
import AvatarWizard from './AvatarWizard'
import AvatarJester from './AvatarJester'

export type Expression = 'thinking' | 'stressed' | 'confident' | 'excited'

interface Props {
  avatar: Avatar
  size?: number
  animate?: boolean
  expression?: Expression
}

export default function AvatarCharacter({ avatar, size = 160, animate = true, expression = 'thinking' }: Props) {
  const map = {
    genie: <AvatarGenie size={size} animate={animate} expression={expression} />,
    detective: <AvatarDetective size={size} animate={animate} />,
    pirate: <LiveAvatar avatar="pirate" size={size} />,
    wizard: <AvatarWizard size={size} animate={animate} expression={expression} />,
    jester: <AvatarJester size={size} animate={animate} />,
  }
  return map[avatar]
}