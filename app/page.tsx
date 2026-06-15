'use client'

import { useState } from 'react'
import Link from 'next/link'
import AudioRecorder from '@/components/AudioRecorder'
import ReflectionResult from '@/components/ReflectionResult'
import { saveReflection } from '@/lib/firestore'
import { PLAYERS, type Player } from '@/lib/types'
import type { ReflectionData } from '@/lib/types'

type Step = 'select' | 'record' | 'analyzing' | 'result'

export default function HomePage() {
  const [step, setStep] = useState<Step>('select')
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)
  const [transcript, setTranscript] = useState('')
  const [reflection, setReflection] = useState<ReflectionData | null>(null)
  const [gameDate, setGameDate] = useState(() => new Date().toLocaleDateString('ja-JP'))
  const [error, setError] = useState('')

  const handleSelectPlayer = (player: Player) => {
    setSelectedPlayer(player)
    setStep('record')
  }

  const handleTranscriptReady = async (text: string) => {
    setTranscript(text)
    setStep('analyzing')
    setError('')

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data: ReflectionData = await res.json()
      setReflection(data)
      setStep('result')
    } catch (e) {
      setError('分析に失敗しました。もう一度お試しください。')
      setStep('record')
      console.error(e)
    }
  }

  const handleSave = async (data: ReflectionData) => {
    await saveReflection({ ...data, transcript, gameDate, player: selectedPlayer! })
  }

  const handleReset = () => {
    setStep('select')
    setSelectedPlayer(null)
    setTranscript('')
    setReflection(null)
    setError('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <header className="bg-green-700 text-white px-4 py-4 flex items-center justify-between shadow-md">
        <h1 className="text-xl font-bold">⚽ サッカー振り返り</h1>
        <Link href="/history" className="text-green-100 text-sm hover:text-white underline">
          履歴を見る
        </Link>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
            {error}
          </div>
        )}

        {step === 'select' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-gray-700">誰の振り返りですか？</h2>
            <div className="grid grid-cols-2 gap-3">
              {PLAYERS.map((player) => (
                <button
                  key={player}
                  onClick={() => handleSelectPlayer(player)}
                  className="py-4 px-3 rounded-xl border-2 border-green-200 text-green-800 font-bold text-sm hover:bg-green-600 hover:text-white hover:border-green-600 transition-all"
                >
                  {player}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'record' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button onClick={handleReset} className="text-sm text-green-600 hover:text-green-800 underline">
                ← 選び直す
              </button>
              <span className="bg-green-100 text-green-800 text-sm font-bold px-3 py-1 rounded-full">
                {selectedPlayer}
              </span>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <label className="block text-sm font-semibold text-gray-600 mb-2">活動日</label>
              <input
                type="date"
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-green-500"
                defaultValue={new Date().toISOString().split('T')[0]}
                onChange={(e) =>
                  setGameDate(
                    e.target.value
                      ? new Date(e.target.value).toLocaleDateString('ja-JP')
                      : gameDate
                  )
                }
              />
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h2 className="text-base font-bold text-gray-700 mb-1">振り返り会話を録音してください</h2>
              <p className="text-xs text-gray-400 mb-4">
                「今日の目標は？」「できたことは？」など自由に会話してください
              </p>
              <AudioRecorder onTranscriptReady={handleTranscriptReady} />
            </div>
          </div>
        )}

        {step === 'analyzing' && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm text-center space-y-4">
            <div className="text-5xl animate-bounce">⚽</div>
            <p className="text-gray-600 font-semibold">会話を分析中...</p>
            <p className="text-sm text-gray-400">Claude AIが振り返り項目を抽出しています</p>
          </div>
        )}

        {step === 'result' && reflection && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button onClick={handleReset} className="text-sm text-green-600 hover:text-green-800 underline">
                ← 新しく振り返る
              </button>
              <span className="bg-green-100 text-green-800 text-sm font-bold px-3 py-1 rounded-full">
                {selectedPlayer}
              </span>
            </div>
            <ReflectionResult data={reflection} gameDate={gameDate} onSave={handleSave} />
          </div>
        )}
      </main>
    </div>
  )
}
