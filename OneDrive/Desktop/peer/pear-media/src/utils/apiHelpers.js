// utils/apiHelpers.js
// All API integration logic centralized here

const ANTHROPIC_KEY = process.env.REACT_APP_ANTHROPIC_KEY;
const HF_KEY = process.env.REACT_APP_HF_KEY;

/**
 * Workflow A: Enhance a text prompt using Claude API
 */
export const enhancePrompt = async (userPrompt) => {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system: `You are an expert AI prompt engineer for image generation models. 
Transform the user's simple text request into a vivid, detailed image generation prompt.
Include: subject details, lighting style, camera angle/lens, color palette, artistic style/mood, and atmosphere.
Keep it under 80 words. Return ONLY the enhanced prompt, no explanations.`,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Claude API error');
    }

    const data = await response.json();
    return { success: true, text: data.content[0].text.trim() };
  } catch (error) {
    console.error('Enhance error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Workflow A/B: Generate an image using Pollinations.ai (free, no key needed)
 * Returns a URL to the generated image
 */
export const generateImage = (prompt, style = '', width = 768, height = 768) => {
  const fullPrompt = style ? `${prompt}, ${style}` : prompt;
  const encodedPrompt = encodeURIComponent(fullPrompt);
  const seed = Math.floor(Math.random() * 999999);
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true&enhance=true`;
};

/**
 * Generate multiple variation images with different seeds/styles
 */
export const generateVariations = (basePrompt, styles = []) => {
  const variationStyles = styles.length > 0 ? styles : [
    'photorealistic, 8k, sharp',
    'digital art, vibrant colors, artstation',
    'oil painting, impressionist style',
  ];
  return variationStyles.map((style, i) => ({
    url: generateImage(basePrompt, style, 512, 512),
    style,
    id: i,
  }));
};

/**
 * Workflow B: Analyze an image using Claude Vision API
 * Accepts base64 image data
 */
export const analyzeImage = async (base64Data, mimeType = 'image/jpeg') => {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        system: `You are a visual analysis AI. Analyze the image and return a JSON object with these exact keys:
{
  "subject": "main subject/objects",
  "mood": "emotional tone/atmosphere",
  "style": "artistic style (e.g. photorealistic, oil painting, cyberpunk)",
  "colors": "dominant color palette",
  "lighting": "lighting description",
  "prompt": "a 60-word image generation prompt based on this image's style and content"
}
Return ONLY the JSON, no markdown, no explanation.`,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: mimeType, data: base64Data },
              },
              { type: 'text', text: 'Analyze this image.' },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Vision API error');
    }

    const data = await response.json();
    const raw = data.content[0].text.trim();
    const parsed = JSON.parse(raw);
    return { success: true, analysis: parsed };
  } catch (error) {
    console.error('Analysis error:', error);
    // Fallback: use HF BLIP if Claude fails
    if (HF_KEY) {
      return analyzeImageHF(base64Data);
    }
    return { success: false, error: error.message };
  }
};

/**
 * Fallback: Hugging Face BLIP captioning
 */
export const analyzeImageHF = async (base64Data) => {
  try {
    const blob = base64ToBlob(base64Data);
    const response = await fetch(
      'https://api-inference.huggingface.co/models/Salesforce/blip-image-captioning-large',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${HF_KEY}` },
        body: blob,
      }
    );
    const data = await response.json();
    const caption = data[0]?.generated_text || 'Image analysis unavailable';
    return {
      success: true,
      analysis: {
        subject: caption,
        mood: 'Detected via BLIP model',
        style: 'Photorealistic',
        colors: 'Mixed palette',
        lighting: 'Natural',
        prompt: caption + ', high quality, detailed, professional photography',
      },
    };
  } catch (err) {
    return { success: false, error: 'Analysis failed. Please add API keys.' };
  }
};

function base64ToBlob(base64) {
  const byteString = atob(base64);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
  return new Blob([ab]);
}
