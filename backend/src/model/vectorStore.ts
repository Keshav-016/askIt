import { OllamaEmbeddings } from '@langchain/ollama';
import { Chroma } from '@langchain/community/vectorstores/chroma';
import { ChromaClient } from 'chromadb';
import { CHROMA_COLLECTION } from './config';

const embeddings = new OllamaEmbeddings({
  model: 'nomic-embed-text',
});

const chromaClient = new ChromaClient({
  host: process.env.CHROMA_HOST || 'localhost',
  port: Number(process.env.CHROMA_PORT || 8000),
  ssl: (process.env.CHROMA_SSL || 'false').toLowerCase() === 'true',
});

let vectorStorePromise: Promise<Chroma> | null = null;

function suppressChromaEmbeddingConfigWarning() {
  const marker = '__chromaWarnPatched__';
  const globalObj = globalThis as typeof globalThis & { [key: string]: boolean };

  if (globalObj[marker]) return;
  globalObj[marker] = true;

  const originalWarn = console.warn.bind(console);
  console.warn = (...args: unknown[]) => {
    const firstArg = args[0];
    if (
      typeof firstArg === 'string' &&
      firstArg.includes('No embedding function configuration found for collection')
    ) {
      return;
    }
    originalWarn(...args);
  };
}

suppressChromaEmbeddingConfigWarning();

export async function getVectorStore() {
  if (!vectorStorePromise) {
    vectorStorePromise = Chroma.fromExistingCollection(embeddings, {
      collectionName: CHROMA_COLLECTION,
      index: chromaClient,
    });
  }

  return await vectorStorePromise;
}

export async function createVectorStore(docs: any) {
  const store = await Chroma.fromDocuments(docs, embeddings, {
    collectionName: CHROMA_COLLECTION,
    index: chromaClient,
    collectionMetadata: {
      'hnsw:space': 'cosine',
    },
  });

  vectorStorePromise = Promise.resolve(store);
  return store;
}
