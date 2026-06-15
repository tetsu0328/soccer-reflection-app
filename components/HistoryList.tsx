'use client'

import { useEffect, useState } from 'react'
import { getReflections } from '@/lib/firestore'
import { PLAYERS, type Player } from '@/lib/types'
import type { ReflectionRecord } from '@/lib/types'

export default function HistoryList() {
  const [activePlayer, setActivePlayer] = useState<Player>(PLAYERS[0])
  const [records, setRecords] = useState<ReflectionRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setExpanded(null)
    getReflections(activePlayer)
      .then(setRecords)
      .finally(() => setLoading(false))
  }, [activePlayer])

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {PLAYERS.map((player) => (
          <button
            key={player}
            onClick={() => setActivePlayer(player)}
            className={`py-2 px-3 rounded-lg text-sm font-bold transition-all ${
              activePlayer === player
                ? 'bg-green-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-green-400'
            }`}
          >
            {player}
          </button>
        ))}
      </div>

      {loading && <p className="text-gray-500 text-center py-8">読み込み中...</p>}

      {!loading && records.length === 0 && (
        <p className="text-gray-400 text-center py-8">
          {activePlayer} の振り返りはまだありません
        </p>
      )}

      {!loading && records.length > 0 && (
        <div className="space-y-3">
          {records.map((r) => (
            <div key={r.id} className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition text-left"
              >
                <div>
                  <span className="font-bold text-green-700">{r.gameDate}</span>
                  <p className="text-sm text-gray-500 mt-0.5 truncate max-w-xs">
                    目標: {r.todayGoal || '—'}
                  </p>
                </div>
                <span className="text-gray-400 text-lg">{expanded === r.id ? '▲' : '▼'}</span>
              </button>

              {expanded === r.id && (
                <div className="border-t border-gray-100 p-4 space-y-3 bg-gray-50 text-sm">
                  {[
                    ['今日の目標', r.todayGoal],
                    ['できたこと（攻撃）', r.doneOffense],
                    ['できたこと（守備）', r.doneDefense],
                    ['できなかったこと（攻撃）', r.notDoneOffense],
                    ['できなかったこと（守備）', r.notDoneDefense],
                    ['印象的なプレーをした人', r.impressivePlayer],
                    ['次の活動で意識すること', r.nextFocus],
                    ['コーチからの一言', r.coachComment],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-xs font-semibold text-gray-400">{label}</p>
                      <p className="text-gray-800">{value || '—'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
