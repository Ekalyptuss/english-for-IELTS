export const cloudMode = import.meta.env.MODE === 'cloud';
export const engineLabel = cloudMode ? 'Cloudflare AI' : 'AI lokal';
