'use client'

import { useEffect, useState } from 'react'
import { getReflections } from '@/lib/firestore'
import type { ReflectionRecord } from '@/lib/types'

export default function HistoryList() {
  const [records, setRecords] = useState<ReflectionRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    getReflections()
      .then(setRecords)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-gray-500 text-center py-8">読み込み中...</p>
  if (records.length === 0)
    return <p className="text-gray-400 text-center py-8">振り返りの履歴がまだありません</p>

  return (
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
  )
}
