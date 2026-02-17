import { ChatOllama } from '@langchain/ollama';
export const CHROMA_COLLECTION = 'ragdocs';
export const DATA_PATH = './data';

export const llm = new ChatOllama({
  model: 'llama3',
  temperature: 0.1,
  topP: 0.9,
  repeatPenalty: 1.1,
  numCtx: 2048, // Smaller context window for speed
  numPredict: 256, // Limit prediction tokens
  numGpu: 1, // Use GPU if available
  numThread: 4, // Optimize thread usage
});
