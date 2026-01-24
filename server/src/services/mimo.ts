import axios from 'axios';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { loadConfig } from '../config.ts';
import type { MiMoChatRequest } from '../../src/api';

export const createMiMoChatTask = async (payload: MiMoChatRequest, apiKey?: string) => {
  const config = loadConfig();
  const finalApiKey = apiKey || config.mimoApiKey;
  const baseUrl = config.mimoBaseUrl || 'https://api.mimo.xiaomi.com/v1'; // Default placeholder

  if (!finalApiKey) {
    throw new Error('MiMo API key is not configured. Please set MIMO_API_KEY in .env');
  }

  const agent = config.httpsProxy ? new HttpsProxyAgent(config.httpsProxy) : undefined;

  // Construct the client
  const client = axios.create({
    baseURL: baseUrl,
    ...(agent ? { httpsAgent: agent, proxy: false } : {}),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${finalApiKey}`,
    },
    timeout: 60000,
  });

  try {
    // Attempting to use OpenAI-compatible format as it is the industry standard.
    // Use /chat/completions if the baseUrl doesn't include it.
    // If the user provided a full URL including path in MIMO_BASE_URL, axios will use it if we pass '' or handle it.
    // We'll assume MIMO_BASE_URL is the base (e.g. host/v1) and append /chat/completions.
    // However, to be safe, we check if the user included the path.

    // For now, let's assume standard OpenAI structure:
    // If the baseUrl already includes the full path, we use an empty string for the post call
    const apiPath = baseUrl.includes('/chat/completions') ? '' : '/chat/completions';

    const requestBody: any = {
      model: payload.model || 'mimo-v2-flash',
      messages: [
        { role: 'user', content: payload.prompt }
      ],
      stream: false
    };

    // If payload has temperature/max_tokens, add them back (optional)
    if (payload.temperature) requestBody.temperature = payload.temperature;
    if (payload.max_tokens) requestBody.max_tokens = payload.max_tokens;

    console.log(`[MiMo] Final URL: ${baseUrl}${apiPath}`);
    console.log(`[MiMo] Request Body: ${JSON.stringify(requestBody)}`);

    // Add both common Auth headers to be safe
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${finalApiKey}`,
      'api-key': finalApiKey,
      'x-api-key': finalApiKey
    };

    const response = await client.post(apiPath, requestBody, { headers });

    console.log(`[MiMo] Response received. Status: ${response.status}`);

    // Parse response - assuming OpenAI compatible format
    const content = response.data?.choices?.[0]?.message?.content;

    if (content) {
      console.log('[MiMo] Successfully extracted content.');
      return { content };
    } else {
      console.warn('[MiMo] Unexpected response format:', JSON.stringify(response.data, null, 2));
      return {
        content: typeof response.data === 'string' ? response.data : JSON.stringify(response.data)
      };
    }

  } catch (error: any) {
    const errorData = error.response?.data;
    console.error('[MiMo] API Call Error:', {
      status: error.response?.status,
      message: error.message,
      data: errorData
    });
    throw new Error(errorData?.error?.message || 'Failed to call MiMo API');
  }
};