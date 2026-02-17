import fs from 'fs';
import path from 'path';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { createVectorStore } from './vectorStore';
import { PDFParse } from 'pdf-parse';
import { DATA_PATH } from './config';

async function loadPDF(filePath: string) {
  const parser = new PDFParse({ url: filePath });
  const data = await parser.getText();
  return data.text;
}

function cleanText(text: string) {
  return text
    .replace(/Table of Contents[\s\S]*?FORWARD/gi, '')
    .replace(/All rights reserved[\s\S]*?About the author/gi, '')
    .replace(/\n\d+\n/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ⭐ Split By Chapters
function splitByChapters(text: string) {
  return text.split(/CHAPTER \d+:/gi).filter(Boolean);
}

export async function ingest(targetFiles?: string[]) {
  const files = targetFiles && targetFiles.length > 0 ? targetFiles : fs.readdirSync(DATA_PATH);

  let documents: any[] = [];

  for (const fileRef of files) {
    const filePath = path.isAbsolute(fileRef) ? fileRef : path.join(DATA_PATH, fileRef);
    const fileName = path.basename(filePath);

    if (!fileName.toLowerCase().endsWith('.pdf')) continue;

    console.log('📘 Processing:', fileName);

    const rawText = await loadPDF(filePath);

    const cleaned = cleanText(rawText);

    const chapters = splitByChapters(cleaned);

    chapters.forEach((chapterText, index) => {
      documents.push({
        pageContent: chapterText,
        metadata: {
          source: fileName,
          chapter: index + 1,
        },
      });
    });
  }

  if (documents.length === 0) {
    console.log('⚠️ No valid PDF content found to ingest');
    return;
  }

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1800,
    chunkOverlap: 200,
    separators: ['\n## ', '\n### ', '\n\n', '\n', '. '],
  });

  const splitDocs = await splitter.splitDocuments(documents);

  await createVectorStore(splitDocs);

  console.log('✅ Documents ingested successfully');
}
