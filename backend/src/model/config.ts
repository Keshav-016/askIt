import { ChatOllama } from '@langchain/ollama';
export const CHROMA_COLLECTION = 'ragdocs';
export const DATA_PATH = process.env.DATA_PATH || './data';

const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';

export const llm = new ChatOllama({
  baseUrl: ollamaBaseUrl,
  model: 'llama3',
  temperature: 0.1,
  topP: 0.9,
  repeatPenalty: 1.1,
  numCtx: 2048,
  numPredict: 256,
  numGpu: Number(process.env.OLLAMA_NUM_GPU || 1),
  numThread: Number(process.env.OLLAMA_NUM_THREAD || 4),
});
