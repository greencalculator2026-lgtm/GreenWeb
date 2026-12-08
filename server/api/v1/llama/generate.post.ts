// server/api/llama/generate.post.ts
import type { IncomingMessage, ServerResponse } from 'http'

interface LlamaRequestBody {
    model: string
    prompt: string
    stream?: boolean
    options?: {
        num_ctx?: number
        temperature?: number
        num_thread?: number
        num_predict?: number
        stop?: string[]
    }
}

interface LlamaApiResponse {
    response?: string
}

export default defineEventHandler(async (event) => {
    try {
        const body = await readBody<LlamaRequestBody>(event)

        if (!body.prompt || !body.model) {
            throw createError({ statusCode: 400, statusMessage: 'Missing model or prompt' })
        }

        // ⚡ 呼叫內部或外部 Llama API
        const llamaRes = await $fetch<LlamaApiResponse>('/api/v1/llama/generate', {
            baseURL: requireBackendOrigin(event),
            method: 'POST',
            body
        })

        // 清理 response，例如去掉 <END> 並 trim
        const cleanedResponse = (llamaRes.response || '').replace(/\s*<END>\s*$/, '').trim()

        return {
            success: true,
            response: cleanedResponse
        }
    } catch (err: any) {
        // 統一錯誤回傳格式
        return {
            success: false,
            error: err.message || 'Internal server error'
        }
    }
})
