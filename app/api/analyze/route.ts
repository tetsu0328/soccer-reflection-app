import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import type { ReflectionData } from '@/lib/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const { transcript } = await req.json()

  if (!transcript || transcript.trim().length === 0) {
    return NextResponse.json({ error: '会話内容がありません' }, { status: 400 })
  }

  const prompt = `あなたはサッカーの振り返りをサポートするアシスタントです。
以下は子供のサッカーの練習・試合後の振り返り会話の書き起こしです。
この会話から以下の項目を抽出し、必ずJSONのみを返してください（説明文不要）。

抽出する項目：
- todayGoal: 今日の目標
- doneOffense: できたこと（攻撃面）
- doneDefense: できたこと（守備面）
- notDoneOffense: できなかったこと（攻撃面）
- notDoneDefense: できなかったこと（守備面）
- impressivePlayer: 印象的なプレーをした人
- nextFocus: 次の活動で意識すること
- coachComment: ""

会話から明確に読み取れない項目は空文字列にしてください。
攻撃・守備の区別が会話で明示されていない場合は内容から判断して振り分けてください。

会話：
${transcript}

JSON:
`

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    return NextResponse.json({ error: '解析に失敗しました' }, { status: 500 })
  }

  const reflection: ReflectionData = JSON.parse(jsonMatch[0])
  return NextResponse.json(reflection)
}
