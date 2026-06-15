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
  createdAt: Date
}
