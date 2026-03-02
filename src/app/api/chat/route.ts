import { toAISdkStream } from '@mastra/ai-sdk'
import { toAISdkV5Messages } from '@mastra/ai-sdk/ui'
import type { ChunkType, MastraModelOutput } from '@mastra/core/stream'
import { createUIMessageStreamResponse } from 'ai'
import { mastraClient } from '@/lib/mastra-client'
import { NextResponse } from 'next/server'

const THREAD_ID = 'example-user-id-2'
const RESOURCE_ID = 'weather-chat'
const AGENT_ID = 'weather-agent'

export async function POST(req: Request) {
  const params = await req.json()

  const agent = mastraClient.getAgent(AGENT_ID)
  const response = await agent.stream(params.messages, {
    memory: {
      thread: THREAD_ID,
      resource: RESOURCE_ID,
    },
  })

  const { readable, writable } = new TransformStream<ChunkType, ChunkType>()
  const writer = writable.getWriter()

  response
    .processDataStream({
      onChunk: async (chunk) => {
        await writer.write(chunk as ChunkType)
      },
    })
    .then(() => writer.close())
    .catch((err) => writer.abort(err))

  const aiStream = toAISdkStream(readable as unknown as MastraModelOutput, {
    from: 'agent',
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return createUIMessageStreamResponse({ stream: aiStream as any })
}

export async function GET() {
  const thread = mastraClient.getMemoryThread({
    threadId: THREAD_ID,
    agentId: AGENT_ID,
  })

  let uiMessages: ReturnType<typeof toAISdkV5Messages> = []

  try {
    const result = await thread.listMessages()
    uiMessages = toAISdkV5Messages(result.messages ?? [])
  } catch {
    console.log('No previous messages found.')
  }

  return NextResponse.json(uiMessages)
}
