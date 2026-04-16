# 🍐 Pear Media — AI Creative Studio

A React web app integrating multiple APIs for AI-powered text prompt engineering and image generation.

**Live Demo:** https://pear-media.vercel.app  
**GitHub:** https://github.com/Saimanjunath003/pear-media

## ✨ Features

### Workflow A — Creative Studio (Text → Image)
1. Enter a simple text idea
2. Claude Haiku enhances it with professional photography language
3. Review & edit the enhanced prompt, pick a style
4. Pollinations AI generates a high-quality image

### Workflow B — Style Lab (Image → Variations)
1. Upload an image (PNG, JPG, WEBP)
2. Claude Vision analyzes: subject, mood, style, colors, lighting
3. Select variation styles → get 3 stylistic variations

## 🛠 Tech Stack

| Category | Technology |
|----------|-----------|
| Frontend | React 18, CSS3 |
| Text/Vision AI | Anthropic Claude Haiku |
| Image Generation | Pollinations.ai (free, no key needed) |
| Fallback | Hugging Face BLIP |
| Deployment | Vercel |

## 🚀 How to Run Locally

```bash
git clone https://github.com/Saimanjunath003/pear-media.git
cd pear-media
npm install
cp .env.example .env
# Edit .env with your API keys
npm start
```

## 🔑 API Keys Setup

Edit `.env`:
```
REACT_APP_ANTHROPIC_KEY=your_key_here
REACT_APP_HF_KEY=your_hf_token_here  # optional
```

- **Anthropic** (required): https://console.anthropic.com
- **Pollinations.ai** (image gen): FREE, no key needed
- **Hugging Face** (optional): https://huggingface.co/settings/tokens

## 📁 Project Structure

```
src/
├── App.js                # Root + tab routing
├── App.css               # Global design system
├── components/
│   ├── Navbar.js
│   ├── WorkflowText.js   # Text → Enhance → Generate
│   └── WorkflowImage.js  # Upload → Analyze → Variations
└── utils/
    └── apiHelpers.js     # All API calls
```

## 🚢 Deploy on Vercel

1. Push to GitHub (`.env` is gitignored)
2. Import repo on vercel.com
3. Add environment variables in Vercel Dashboard
4. Deploy

## 🔒 Security

Keys in `.env` are never committed. Set them in Vercel Dashboard for production.
