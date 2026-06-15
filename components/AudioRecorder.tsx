'use client'

import { useState, useRef, useEffect } from 'react'

interface AudioRecorderProps {
  onTranscriptReady: (transcript: string) => void
  disabled?: boolean
}

export default function AudioRecorder({ onTranscriptReady, disabled }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [recordingTime, setRecordingTime] = useState(0)
  const [hasSupport, setHasSupport] = useState(true)
  const [manualMode, setManualMode] = useState(false)
  const [manualText, setManualText] = useState('')

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isRecordingRef = useRef(false)
  const fullTranscriptRef = useRef('')

  const getSpeechRecognitionClass = (): (new () => SpeechRecognition) | null => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any
    return w.SpeechRecognition || w.webkitSpeechRecognition || null
  }

  useEffect(() => {
    if (!getSpeechRecognitionClass()) setHasSupport(false)
  }, [])

  const startRecording = () => {
    const SpeechRecognitionClass = getSpeechRecognitionClass()
    if (!SpeechRecognitionClass) return

    fullTranscriptRef.current = ''
    setTranscript('')
    setRecordingTime(0)

    const recognition = new SpeechRecognitionClass()
    recognition.lang = 'ja-JP'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          fullTranscriptRef.current += event.results[i][0].transcript
        } else {
          interim += event.results[i][0].transcript
        }
      }
      setTranscript(fullTranscriptRef.current + interim)
    }

    recognition.onend = () => {
      if (isRecordingRef.current) {
        recognition.start()
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== 'no-speech') {
        console.error('Speech recognition error:', event.error)
      }
    }

    recognition.start()
    recognitionRef.current = recognition
    isRecordingRef.current = true
    setIsRecording(true)

    timerRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1)
    }, 1000)
  }

  const stopRecording = () => {
    isRecordingRef.current = false
    recognitionRef.current?.stop()
    recognitionRef.current = null
    if (timerRef.current) clearInterval(timerRef.current)
    setIsRecording(false)
    onTranscriptReady(fullTranscriptRef.current || transcript)
  }

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  if (!hasSupport || manualMode) {
    return (
      <div className="space-y-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
          テキストで会話内容を入力してください
        </div>
        <textarea
          className="w-full border border-gray-300 rounded-lg p-3 h-48 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="例：&#10;親：今日の目標は何だった？&#10;子：ドリブルで抜くことを意識した。&#10;親：試合でできたことは？&#10;..."
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          disabled={disabled}
        />
        <div className="flex gap-2">
          <button
            onClick={() => onTranscriptReady(manualText)}
            disabled={disabled || manualText.trim().length === 0}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            振り返りを分析する
          </button>
          {hasSupport && (
            <button
              onClick={() => setManualMode(false)}
              className="px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition"
            >
              音声入力に戻る
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          Chrome推奨 ・ 日本語で話してください
        </div>
        <button
          onClick={() => setManualMode(true)}
          className="text-xs text-gray-400 hover:text-gray-600 underline"
        >
          テキスト入力に切り替え
        </button>
      </div>

      <div className="flex flex-col items-center gap-4">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={disabled}
          className={`w-24 h-24 rounded-full text-white font-bold text-lg shadow-lg transition-all ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 animate-pulse'
              : 'bg-green-600 hover:bg-green-700'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isRecording ? '停止' : '録音'}
        </button>

        {isRecording && (
          <div className="flex items-center gap-2 text-red-500 font-mono text-lg">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-ping inline-block" />
            {formatTime(recordingTime)}
          </div>
        )}
      </div>

      {transcript && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 max-h-40 overflow-y-auto">
          <p className="text-xs text-gray-400 mb-1">認識中のテキスト：</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{transcript}</p>
        </div>
      )}

      {!isRecording && transcript && (
        <button
          onClick={() => onTranscriptReady(transcript)}
          disabled={disabled}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50 transition"
        >
          振り返りを分析する
        </button>
      )}
    </div>
  )
}
