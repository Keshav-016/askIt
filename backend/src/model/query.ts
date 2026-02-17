import { getVectorStore } from './vectorStore';
import { llm } from './config';

async function rerankDocuments(question: string, docs: any) {
  const scoredDocs = [];

  for (const { doc, score } of docs) {
    const judgePrompt = `
You are evaluating document relevance.

Rate how well the document helps answer the question.

Return ONLY a number between 0 and 1.

Question:
${question}

Document:
${doc.pageContent}
`;

    const response = await llm.invoke(judgePrompt);

    const contentText = typeof response.content === 'string' ? response.content : response.content.map((block) => (typeof block === 'string' ? block : block.text || '')).join('');

    const relevance = parseFloat(contentText.trim()) || 0;

    scoredDocs.push({
      doc,
      vectorScore: score,
      llmScore: relevance,
    });
  }

  return scoredDocs.sort((a, b) => b.llmScore - a.llmScore).slice(0, 3);
}

async function generateQueries(question: string) {
  const expansionPrompt = `
You are helping improve document retrieval for a programming knowledge base.

The domain is:
System Design , High Level Design , Backed Development.

Generate 3 alternative search queries related to the question.
Keep them focused ONLY on System Design.

Question: ${question}

Return ONLY the queries.
One query per line.
Do NOT add explanations.
`;

  const response = await llm.invoke(expansionPrompt);

  const contentText = typeof response.content === 'string' ? response.content : response.content.map((block) => (typeof block === 'string' ? block : block.text || '')).join('');

  return contentText
    .split('\n')
    .map((q) => q.trim())
    .map((q) => q.replace(/^[\*\-\•\◦\▪\▫]\s*/, '')) // Remove bullet points
    .filter((q) => q.length > 0 && !q.includes(':'));
}

export async function askQuestion(question: string): Promise<string> {
  const vectorStore = await getVectorStore();

  // --- Generate Expanded Queries ---
  const expandedQueries = await generateQueries(question);
  const allQueries = [question, ...expandedQueries];

  const results = [];

  for (const q of allQueries) {
    const r = await vectorStore.similaritySearchWithScore(q, 6);
    results.push(...r);
  }

  // --- Deduplicate ---
  const uniqueDocs = new Map();

  results.forEach(([doc, score]) => {
    const key = `${doc.metadata?.source}-${doc.metadata?.chapter}-${doc.pageContent.slice(0, 50)}`;

    if (!uniqueDocs.has(key) || uniqueDocs.get(key).score > score) {
      uniqueDocs.set(key, { doc, score });
    }
  });

  // --- Convert to Array ---
  const vectorDocs = Array.from(uniqueDocs.values());

  // --- Vector Pre-Filtering ---
  const bestScore = Math.min(...vectorDocs.map((d) => d.score));

  const filteredDocs = vectorDocs
    .filter((d) => d.score <= bestScore + 0.1)
    .sort((a, b) => a.score - b.score)
    .slice(0, 6);

  if (!filteredDocs.length) {
    console.log('❌ Context not strong enough.');
    return "Sorry, I don't have enough context to answer that question.";
  }

  // ⭐ Rerank using LLM
  const rerankedDocs = await rerankDocuments(question, filteredDocs);

  // --- Build Context ---
  const context = rerankedDocs.map((d) => d.doc.pageContent).join('\n\n');

  const prompt = `
You are a senior system design assistant.

STRICT RULES:
- Base your answer ONLY on the provided context
- Do NOT add design ideas not explicitly mentioned
- Follow the SAME structure as the context
- Do NOT generalize
- Do NOT write in first person

Context:
${context}

Question:
${question}

Answer:
`;

  const response = await llm.invoke(prompt);

  const contentText = typeof response.content === 'string' ? response.content : response.content.map((block) => (typeof block === 'string' ? block : block.text || '')).join('');

  return contentText;
}
