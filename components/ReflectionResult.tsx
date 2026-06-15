'use client'

import { useRef, useState } from 'react'
import type { ReflectionData } from '@/lib/types'

interface Props {
  data: ReflectionData
  gameDate: string
  onSave: (data: ReflectionData) => Promise<void>
}

const FIELDS: { key: keyof ReflectionData; label: string; editable?: boolean }[] = [
  { key: 'todayGoal', label: '今日の目標' },
  { key: 'doneOffense', label: 'できたこと（攻撃）' },
  { key: 'doneDefense', label: 'できたこと（守備）' },
  { key: 'notDoneOffense', label: 'できなかったこと（攻撃）' },
  { key: 'notDoneDefense', label: 'できなかったこと（守備）' },
  { key: 'impressivePlayer', label: '印象的なプレーをした人' },
  { key: 'nextFocus', label: '次の活動で意識すること' },
  { key: 'coachComment', label: 'コーチからの一言', editable: true },
]

export default function ReflectionResult({ data, gameDate, onSave }: Props) {
  const [form, setForm] = useState<ReflectionData>(data)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)

  const handleChange = (key: keyof ReflectionData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    await onSave(form)
    setSaving(false)
    setSaved(true)
  }

  const handlePrint = async () => {
    const { default: jsPDF } = await import('jspdf')
    const { default: html2canvas } = await import('html2canvas')
    if (!printRef.current) return

    const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
    pdf.save(`サッカー振り返り_${gameDate}.pdf`)
  }

  return (
    <div className="space-y-4">
      <div ref={printRef} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-xl font-bold text-green-700">⚽ サッカー振り返りシート</h2>
          <span className="text-sm text-gray-500">{gameDate}</span>
        </div>

        {FIELDS.map(({ key, label, editable }) => (
          <div key={key} className="space-y-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              {label}
            </label>
            {editable ? (
              <textarea
                className="w-full border border-gray-300 rounded-lg p-3 text-sm min-h-[80px] focus:outline-none focus:ring-2 focus:ring-green-500"
                value={form[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                placeholder="コーチが記入..."
              />
            ) : (
              <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-800 min-h-[44px]">
                {form[key] || <span className="text-gray-400">（会話から読み取れませんでした）</span>}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={saving || saved}
          className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-60 transition"
        >
          {saving ? '保存中...' : saved ? '✓ 保存済み' : '履歴に保存'}
        </button>
        <button
          onClick={handlePrint}
          className="flex-1 bg-gray-800 text-white py-3 rounded-lg font-bold hover:bg-gray-900 transition"
        >
          PDFで出力
        </button>
      </div>
    </div>
  )
}
