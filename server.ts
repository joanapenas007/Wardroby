import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

interface GarmentAnalysis {
  name: string;
  category: 'top' | 'bottom' | 'shoes' | 'outerwear' | 'accessory';
  colorHex: string;
  bbox: [number, number, number, number];
  polygon?: Array<[number, number]>;
  backgroundType: 'uniform' | 'cluttered' | 'studio';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/analyze-garment', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        return res.status(400).json({ error: 'Imagem em falta.' });
      }

      if (!ai) {
        return res.status(503).json({ error: 'Serviço de análise indisponível.' });
      }

      const cleanBase64 = imageBase64.includes(',')
        ? imageBase64.split(',')[1]
        : imageBase64;
      const safeMime = mimeType && mimeType.startsWith('image/') ? mimeType : 'image/jpeg';

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false,
        generation_config: {
          thinking_level: 'low',
        },
        input: [
          {
            type: 'image',
            mime_type: safeMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text:
              'Analisa esta fotografia de uma peça de roupa ou acessório. ' +
              'Devolve em JSON: 1) name: nome curto e elegante em português de Portugal (ex: "Calças de ganga", "Camisa branca", "Ténis pretos", "Blazer bege", "Mala de ombro"); ' +
              '2) category: escolhe exatamente entre "top", "bottom", "shoes", "outerwear", "accessory"; ' +
              '3) colorHex: cor principal da peça em hexadecimal; ' +
              '4) bbox: [ymin, xmin, ymax, xmax] em escala normalizada 0 a 1000 que enquadre apenas a peça principal; ' +
              '5) polygon: lista ordenada no sentido horário de 12 a 20 pontos [y, x] (escala 0 a 1000) a contornar a silhueta exata da peça principal para recortar o fundo; ' +
              '6) backgroundType: "uniform" se fundo liso, "studio" se muito limpo, "cluttered" se tiver objetos ou quarto atrás.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              category: {
                type: 'string',
                enum: ['top', 'bottom', 'shoes', 'outerwear', 'accessory'],
              },
              colorHex: { type: 'string' },
              bbox: {
                type: 'array',
                items: { type: 'number' },
              },
              polygon: {
                type: 'array',
                items: {
                  type: 'array',
                  items: { type: 'number' },
                },
              },
              backgroundType: {
                type: 'string',
                enum: ['uniform', 'cluttered', 'studio'],
              },
            },
            required: ['name', 'category', 'colorHex', 'bbox', 'polygon', 'backgroundType'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        return res.status(502).json({ error: 'Sem resposta da análise visual.' });
      }

      const parsed = JSON.parse(raw) as GarmentAnalysis;
      return res.json(parsed);
    } catch (err) {
      console.error('Analyze garment error:', err);
      return res.status(500).json({ error: 'Falha ao analisar a peça.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`wardroby server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
