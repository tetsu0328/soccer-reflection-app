import Link from 'next/link'
import HistoryList from '@/components/HistoryList'

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <header className="bg-green-700 text-white px-4 py-4 flex items-center gap-3 shadow-md">
        <Link href="/" className="text-green-100 hover:text-white text-sm">
          ← 戻る
        </Link>
        <h1 className="text-xl font-bold">振り返り履歴</h1>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <HistoryList />
      </main>
    </div>
  )
}
