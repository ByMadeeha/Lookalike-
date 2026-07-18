import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Standard premium images list based on style
const STYLE_FALLBACKS: Record<string, string[]> = {
  'Minimalist': [
    'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80'
  ],
  'Industrial': [
    'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80'
  ],
  'Scandinavian': [
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80'
  ],
  'Japanese': [
    'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80'
  ],
  'Futuristic': [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80'
  ],
  'Biophilic': [
    'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&w=1200&q=80'
  ],
  'Luxury': [
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80'
  ],
  'Retro': [
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=1200&q=80'
  ],
  'Cyberpunk': [
    'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&w=1200&q=80'
  ],
  'Organic': [
    'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
  ]
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('Warning: GEMINI_API_KEY is not defined in the environment. Some AI features will use simulated logic.');
  }

  const ai = new GoogleGenAI({
    apiKey: apiKey || 'MOCK_KEY',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Endpoints
  // 1. POST /api/project/clarify -> Generates 3 highly customized follow-up questions
  app.post('/api/project/clarify', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    try {
      if (!apiKey || apiKey === 'MOCK_KEY') {
        throw new Error('No API Key');
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are a professional architectural, interior, and product design consultant.
The user wants to visualize this concept: "${prompt}".
Generate exactly 3 professional, highly customized follow-up clarification questions that will help narrow down their exact vision.
For each question, provide 3 to 4 elegant, specific design options (not generic answers).
Avoid general questions like "What size?". Make them architectural and material specific (e.g. "Polished concrete vs white terrazzo", "Double-height glass walls vs skylights", "Minimal Japanese walnut vs industrial blackened steel").`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING, description: 'The custom, elegant follow-up question' },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3-4 professional design choices'
                }
              },
              required: ['id', 'text', 'options']
            }
          }
        }
      });

      const data = JSON.parse(response.text || '[]');
      return res.json({ questions: data });
    } catch (err: any) {
      console.error('Error generating clarification questions:', err);
      // Fallback questions if API fails or is not available
      const fallbackQuestions = [
        {
          id: 'q1',
          text: 'What architectural profile best defines this concept?',
          options: ['Ultra-minimalist modernism', 'Warm bio-organic curves', 'Sharp industrial geometries', 'Classic heritage details']
        },
        {
          id: 'q2',
          text: 'Which primary materials should dominate the structure?',
          options: ['Metallic glass & polished steel', 'Exposed concrete & matte slate', 'Natural cedar wood & raw quartz', 'Brushed titanium & frosted crystal']
        },
        {
          id: 'q3',
          text: 'How should light interact with this environment?',
          options: ['Golden hour sunlight passing through glass', 'Dramatic shadows & high contrast studio lighting', 'Muted morning illumination', 'Subtle ambient under-glow']
        }
      ];
      return res.json({ questions: fallbackQuestions });
    }
  });

  // 2. POST /api/project/generate -> Generates a visualization based on answers and style options
  app.post('/api/project/generate', async (req, res) => {
    const { prompt, answers, style, material, lighting, perspective } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const compiledRefinedPrompt = `A premium professional visualization of: "${prompt}".
${answers ? Object.entries(answers).map(([qText, ansText]) => `- For ${qText}, the design style is ${ansText}.`).join('\n') : ''}
Style constraint: ${style || 'Minimalist'}
Dominant Material: ${material || 'Glass'}
Lighting: ${lighting || 'Natural'}
Perspective: ${perspective || 'Front'}
Visual vibe: Ultra-premium metallic glass architectural rendering, cinematic lighting, brushed metallic panels, polished chrome accents, floating crystal clear windows, frosted glass depth, rich textures.`;

    try {
      let imageBase64 = '';
      let usedRealAiImage = false;

      // Primary: Attempt to generate real AI image
      if (apiKey && apiKey !== 'MOCK_KEY') {
        try {
          console.log('Attempting to generate real image using gemini-3.1-flash-lite-image...');
          const imageResponse = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite-image',
            contents: {
              parts: [{ text: `${compiledRefinedPrompt}. High resolution architectural rendering, design mockup, stunning masterpiece, no human faces.` }]
            },
            config: {
              imageConfig: {
                aspectRatio: '1:1',
                imageSize: '1K'
              }
            }
          });

          if (imageResponse.candidates?.[0]?.content?.parts) {
            for (const part of imageResponse.candidates[0].content.parts) {
              if (part.inlineData) {
                imageBase64 = `data:image/png;base64,${part.inlineData.data}`;
                usedRealAiImage = true;
                break;
              }
            }
          }
        } catch (imgErr) {
          console.warn('Real AI image generation failed or was not authorized (this is expected if key is unpaid or lacks quota). Proceeding to premium Unsplash/Picsum synthesis engine.');
        }
      }

      // Metadata generation with 3.5-flash
      let refinedData = {
        refinedDescription: `A gorgeous architectural rendering centering on ${style} design philosophies, incorporating high-contrast ${material} structures illuminated by elegant ${lighting} tones from a ${perspective} angle.`,
        colors: [
          { name: 'Metallic Chrome', hex: '#E2E8F0' },
          { name: 'Obsidian Black', hex: '#0F172A' },
          { name: 'Ice Glass Blue', hex: '#E0F2FE' },
          { name: 'Titanium Grey', hex: '#64748B' },
          { name: 'Satin Brass', hex: '#D97706' }
        ],
        moodboard: {
          textures: ['Frosted crystal glass', 'Brushed aluminum', 'Raw porous stone'],
          materials: [material || 'Glass', 'Polished Concrete', 'Brushed Metal'],
          objects: ['Floating architectural panels', 'Custom minimalist seating', 'Sleek geometric accent fixtures'],
          fonts: ['Space Grotesk', 'Inter Tight'],
          lighting: `${lighting || 'Golden Hour'} lighting projecting soft refractions and long shadows.`,
          vibe: `${style || 'Minimalist'} - Pure - Precision`
        },
        unsplashKeywords: ['architecture', 'minimalist', 'interior']
      };

      if (apiKey && apiKey !== 'MOCK_KEY') {
        try {
          const textResponse = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: `You are an expert design curation system. Extract professional styling parameters for this concept:
Prompt: "${prompt}"
Style: "${style}"
Material: "${material}"
Lighting: "${lighting}"
Perspective: "${perspective}"
Answers: ${JSON.stringify(answers || {})}

Generate a cohesive metadata package in JSON.`,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  refinedDescription: { type: Type.STRING },
                  colors: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        hex: { type: Type.STRING }
                      },
                      required: ['name', 'hex']
                    }
                  },
                  moodboard: {
                    type: Type.OBJECT,
                    properties: {
                      textures: { type: Type.ARRAY, items: { type: Type.STRING } },
                      materials: { type: Type.ARRAY, items: { type: Type.STRING } },
                      objects: { type: Type.ARRAY, items: { type: Type.STRING } },
                      fonts: { type: Type.ARRAY, items: { type: Type.STRING } },
                      lighting: { type: Type.STRING },
                      vibe: { type: Type.STRING }
                    },
                    required: ['textures', 'materials', 'objects', 'fonts', 'lighting', 'vibe']
                  },
                  unsplashKeywords: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ['refinedDescription', 'colors', 'moodboard', 'unsplashKeywords']
              }
            }
          });

          if (textResponse.text) {
            refinedData = JSON.parse(textResponse.text);
          }
        } catch (err) {
          console.error('Error generating structured design metadata:', err);
        }
      }

      // If we didn't generate a real base64 AI image, synthesize our premium stock image URL
      let finalImageUrl = imageBase64;
      if (!usedRealAiImage) {
        const keywords = refinedData.unsplashKeywords && refinedData.unsplashKeywords.length > 0 
          ? refinedData.unsplashKeywords 
          : [style || 'minimalist', material || 'glass', 'architecture'];
        
        // Find a fallback in our premium static styled collection
        const fallbacks = STYLE_FALLBACKS[style] || STYLE_FALLBACKS['Minimalist'];
        const fallbackPic = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        
        // Build an elegant query-based Unsplash featured URL
        const randomSeed = Math.floor(Math.random() * 1000);
        finalImageUrl = `https://images.unsplash.com/featured/1000x1000/?${encodeURIComponent(keywords.join(','))}&sig=${randomSeed}`;
        
        // Sometimes the query might return generic images, so we combine it or fallback to pristine curation
        if (!finalImageUrl) {
          finalImageUrl = fallbackPic;
        }
      }

      return res.json({
        imageUrl: finalImageUrl,
        refinedDescription: refinedData.refinedDescription,
        colors: refinedData.colors,
        moodboard: refinedData.moodboard,
        promptUsed: compiledRefinedPrompt,
        usedRealAiImage
      });

    } catch (globalErr: any) {
      console.error('Global visualization generation error:', globalErr);
      return res.status(500).json({ error: 'Failed to build vision. Please try again.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lookalike full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
