export interface ReflectionData {
  todayGoal: string
  doneOffense: string
  doneDefense: string
  notDoneOffense: string
  notDoneDefense: string
  impressivePlayer: string
  nextFocus: string
  coachComment: string
}

export interface ReflectionRecord extends ReflectionData {
  id: string
  transcript: string
  gameDate: string
  player: string
  createdAt: Date
}

export const PLAYERS = ['荒居美音', '荒居顕音', '荒居結音', '荒居夏音'] as const
export type Player = (typeof PLAYERS)[number]
