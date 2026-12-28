import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_LEVELS = new Set(['Beginner', 'Intermediate', 'Advanced']);
const ALLOWED_LENGTHS = new Set(['short', 'medium', 'long']);
const ALLOWED_FOCUS = new Set(['general', 'coeng', 'vowels', 'proverbs', 'capitals']);
const ALLOWED_LANGUAGES = new Set(['km', 'en', 'bi']);

function cleanGeneratedText(raw: string): string {
  return raw
    .replace(/[\u200B\u200C\u200D\uFEFF]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/lessons/generate', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
        });
      }

      const rawTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
      const level = ALLOWED_LEVELS.has(req.body?.level) ? req.body.level : 'Intermediate';
      const length = ALLOWED_LENGTHS.has(req.body?.length) ? req.body.length : 'medium';
      const focus = ALLOWED_FOCUS.has(req.body?.focus) ? req.body.focus : 'general';
      const language: 'km' | 'en' | 'bi' = ALLOWED_LANGUAGES.has(req.body?.language)
        ? req.body.language
        : 'km';

      if (rawTopic.length < 2 || rawTopic.length > 120) {
        return res.status(400).json({
          error: 'Please enter a lesson topic between 2 and 120 characters.',
        });
      }

      const wordRange =
        length === 'short' ? '12 to 18' : length === 'long' ? '40 to 55' : '22 to 32';

      const levelGuidance =
        language === 'en'
          ? level === 'Beginner'
            ? 'Use simple, clear everyday English vocabulary and short sentences.'
            : level === 'Advanced'
            ? 'Use rich academic or technical English vocabulary with varied punctuation and numbers.'
            : 'Use natural student-level English sentences with common capitalization and punctuation.'
          : level === 'Beginner'
          ? 'Use simple everyday Khmer words, clear consonant-vowel syllables, and minimal stacked subscript Coeng clusters.'
          : level === 'Advanced'
          ? 'Use rich academic or literary Khmer vocabulary with natural multi-subscript Coeng clusters, diacritics, and Khmer punctuation (។).'
          : 'Use natural school-level Khmer sentences with moderate subscript Coeng combinations and common vowels.';

      const focusGuidance =
        language === 'en'
          ? focus === 'capitals'
            ? 'Emphasize proper capitalization, Shift symbols, commas, and digits for English QWERTY mastery.'
            : 'Write cohesive, engaging English sentences tailored for student typing fluency.'
          : focus === 'coeng'
          ? 'Emphasize words containing Khmer subscript consonants (Coeng ្) such as ប្រទេស, ខ្ញុំ, ស្ត្រី, សិស្សានុសិស្ស.'
          : focus === 'vowels'
          ? 'Emphasize varied dependent and split vowels (ើ, ឿ, ៀ, េ, ែ, ៃ, ោ, ៅ) and independent vowels.'
          : focus === 'proverbs'
          ? 'Write in the style of concise, inspiring Cambodian educational proverbs or maxims.'
          : 'Write cohesive, natural sentences suited for student typing fluency.';

      const languageRules =
        language === 'en'
          ? [
              '1. Write the "text" field strictly in clean, grammatical English (ASCII letters, spaces, digits, and standard punctuation).',
              '2. Do not include Khmer characters or bullet points inside the "text" field.',
            ]
          : language === 'bi'
          ? [
              '1. Write natural Khmer Unicode sentences (U+1780 to U+17FF) that naturally incorporate 3 to 6 relevant English technical/academic terms or digits in Latin script.',
              '2. Separate words or natural clauses with standard ASCII spaces (" ") and NEVER insert invisible Zero-Width Space (U+200B), ZWNJ, or ZWJ characters.',
            ]
          : [
              '1. Use standard, grammatically accurate Khmer Unicode (U+1780 to U+17FF).',
              '2. Separate words or natural clauses with standard ASCII spaces (" ") so typing students have clear visual pacing.',
              '3. NEVER insert invisible Zero-Width Space (U+200B), ZWNJ, or ZWJ characters.',
              '4. Do not include Latin transliteration, English words, or bullet symbols inside the "text" field.',
            ];

      const systemInstruction = [
        'You are an expert bilingual Khmer and English typing teacher creating student typing practice lessons.',
        'Output strictly valid JSON matching the requested schema.',
        'PASSAGE RULES:',
        ...languageRules,
        `Target length: ${wordRange} words/clauses.`,
        `Reading level (${level}): ${levelGuidance}`,
        `Pedagogical focus: ${focusGuidance}`,
      ].join('\n');

      const languageName =
        language === 'en'
          ? 'English'
          : language === 'bi'
          ? 'Bilingual Khmer and English'
          : 'Khmer Unicode';

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: systemInstruction,
        input: `Create a ${languageName} typing practice lesson about: "${rawTopic}".`,
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              titleKm: {
                type: 'string',
                description: 'Concise Khmer lesson title (3 to 8 Khmer words).',
              },
              titleEn: {
                type: 'string',
                description: 'Concise English lesson title (3 to 7 words).',
              },
              description: {
                type: 'string',
                description: 'One short English sentence describing what the student will practice.',
              },
              text: {
                type: 'string',
                description: 'Clean practice passage separated by standard spaces, with no invisible characters.',
              },
              targetWpm: {
                type: 'integer',
                description: 'Recommended typing speed goal in WPM (between 16 and 55).',
              },
            },
            required: ['titleKm', 'titleEn', 'description', 'text', 'targetWpm'],
          },
        },
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        return res.status(502).json({
          error: 'Gemini returned an empty response. Please try again.',
        });
      }

      const parsed = JSON.parse(rawOutput) as {
        titleKm?: string;
        titleEn?: string;
        description?: string;
        text?: string;
        targetWpm?: number;
      };

      const cleanedText = cleanGeneratedText(parsed.text || '');
      const hasValidScript =
        language === 'en'
          ? /[A-Za-z]/.test(cleanedText)
          : /[\u1780-\u17FF]/.test(cleanedText);

      if (!cleanedText || !hasValidScript) {
        return res.status(502).json({
          error:
            language === 'en'
              ? 'Generated passage did not contain valid English text. Please try again.'
              : 'Generated passage did not contain valid Khmer Unicode text. Please try again.',
        });
      }

      return res.json({
        lesson: {
          titleKm: cleanGeneratedText(parsed.titleKm || rawTopic) || rawTopic,
          titleEn: (parsed.titleEn || rawTopic).trim(),
          description: (
            parsed.description ||
            `AI-generated ${level.toLowerCase()} ${languageName} typing practice on ${rawTopic}.`
          ).trim(),
          text: cleanedText,
          targetWpm: Math.max(15, Math.min(60, Math.round(Number(parsed.targetWpm) || 28))),
          keyboardLang: language === 'en' ? 'en' : 'km',
        },
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate lesson.';
      const status =
        message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')
          ? 403
          : message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 500;
      return res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sela Typing server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
