export const PROVIDERS = {
  llm: [
    { id: "gemini", name: "Gemini 3.1 Pro", desc: "Your API key — text, reasoning", field: "GEMINI_API_KEY", placeholder: "AIza..." },
    { id: "anthropic", name: "Claude Sonnet 4.6", desc: "Anthropic API — premium writing", field: "ANTHROPIC_API_KEY", placeholder: "sk-ant-..." },
  ],
  video: [
    { id: "veo-fast", name: "Veo 3.1 Fast", desc: "$0.15/sec — drafts, social", field: "GEMINI_API_KEY", shared: true },
    { id: "veo", name: "Veo 3.1", desc: "$0.40/sec — hero clips", field: "GEMINI_API_KEY", shared: true },
    { id: "runway", name: "Runway Gen-4.5", desc: "Fallback — proven quality", field: "RUNWAY_API_KEY", placeholder: "rw_..." },
  ],
  image: [
    { id: "nano-banana", name: "Nano Banana 2", desc: "~$0.04/img — fast", field: "GEMINI_API_KEY", shared: true },
    { id: "nano-banana-pro", name: "Nano Banana Pro", desc: "~$0.13/img — studio", field: "GEMINI_API_KEY", shared: true },
    { id: "dalle-azure", name: "DALL-E 3 (Azure)", desc: "Azure credits", field: "AZURE_OPENAI_KEY", placeholder: "..." },
    { id: "dalle-openai", name: "DALL-E 3 (OpenAI)", desc: "$0.04-0.08/img", field: "OPENAI_API_KEY", placeholder: "sk-..." },
  ],
  tts: [
    { id: "azure-tts", name: "Azure Speech TTS", desc: "Neural voices — free credits", field: "AZURE_SPEECH_KEY", placeholder: "..." },
    { id: "elevenlabs", name: "ElevenLabs", desc: "$5/mo — expressive", field: "ELEVENLABS_API_KEY", placeholder: "..." },
    { id: "gemini-tts", name: "Gemini Flash TTS", desc: "Native — your Gemini key", field: "GEMINI_API_KEY", shared: true },
  ],
  news: [
    { id: "gemini-search", name: "Gemini + Google Search", desc: "Grounded search", field: "GEMINI_API_KEY", shared: true },
    { id: "newsapi", name: "NewsAPI", desc: "Free 100 req/day", field: "NEWSAPI_KEY", placeholder: "..." },
  ],
  publish: [
    { id: "instagram", name: "Instagram Graph API", desc: "Meta Business Suite", field: "IG_ACCESS_TOKEN", placeholder: "EAA..." },
    { id: "youtube", name: "YouTube Data API v3", desc: "Google Cloud", field: "YT_API_KEY", placeholder: "AIza..." },
  ],
};

export const CATEGORY_META = {
  llm: { label: "Scripting engine", icon: "pencil" },
  video: { label: "Video generation", icon: "film" },
  image: { label: "Image generation", icon: "image" },
  tts: { label: "Voice / TTS", icon: "mic" },
  news: { label: "News discovery", icon: "search" },
  publish: { label: "Publishing", icon: "upload" },
};

export const STEPS = ["Scout", "Script", "Voice", "Visuals", "Edit", "Publish"];

export const COST_ESTIMATES = {
  llm: { gemini: "~$15-25/mo", anthropic: "~$60-100/mo" },
  video: { "veo-fast": "~$50-80/mo", veo: "~$130-200/mo", runway: "~$120-200/mo" },
  image: { "nano-banana": "~$0-5/mo", "nano-banana-pro": "~$10-20/mo", "dalle-azure": "$0 (credits)", "dalle-openai": "~$20-40/mo" },
  tts: { "azure-tts": "$0 (credits)", elevenlabs: "~$5-22/mo", "gemini-tts": "~$5/mo" },
};
