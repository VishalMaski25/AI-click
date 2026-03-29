// AI Clipart Generator - API Service
// Toggle MOCK_MODE to false once your backend is ready
import * as FileSystem from 'expo-file-system/legacy';

const MOCK_MODE = false; // ← Real mode enabled!

// Backend proxy URL - change this to your deployed backend URL
const API_BASE_URL = 'https://ai-click.onrender.com'; 
// For local development:
// const API_BASE_URL = 'http://10.0.2.2:3001'; // Android emulator

// ── Mock helpers ────────────────────────────────────────────
// Creates a tiny colored PNG (1×1 px) we can up-scale; for demo purposes
// we return the user's own image back with a tinted overlay via SVG→PNG
// but since that's complex, we simply return the SOURCE image back so the
// full UI pipeline (save / share) works end-to-end during testing.

const STYLE_COLORS = {
  cartoon:  '#FF6B6B',
  flat:     '#4ECDC4',
  anime:    '#FF69B4',
  pixel:    '#00D4AA',
  sketch:   '#94A3B8',
};

function createMockPlaceholderBase64(hexColor = '#8B5CF6') {
  // 1×1 pixel BMP in base64 – tiny but valid image
  // We'll use a proper approach: generate a small colored PNG
  // For mock, we just return a minimal valid JPEG (grey pixel)
  // The real images will come from the user's source photo
  return '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMCwsKCwsM' +
    'EQ8SDw0QDBIXEhQVFRcZGhobHCEhIRweHh7/2wBDAQMEBAUEBQkFBQkeFBIUHh4eHh4eHh4eHh4eHh4e' +
    'Hh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCAABAAEDASIAAhEBAxEB/8QAHwAA' +
    'AQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEG' +
    'E1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZ' +
    'WmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxcbHyMnK' +
    '0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJ' +
    'Cgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEhNBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLR' +
    'ChYkNOEl8RcYI4Q/RFhHRUYnJCk2NTg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOE' +
    'hYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq' +
    '8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9U6KKKoD/2Q==';
}

async function mockGenerate(base64Image, stylePrompt, styleId) {
  // Simulate network delay (1.5–3.5 seconds per style)
  const delay = 1500 + Math.random() * 2000;
  await new Promise(r => setTimeout(r, delay));

  // 10% chance of simulated error for testing error states
  if (Math.random() < 0.1) {
    throw new Error('Mock: AI generation timed out. Try again.');
  }

  // In mock mode, return the user's original image back
  // so the full save/share pipeline works with a real image
  return base64Image;
}

// ── Real API call ───────────────────────────────────────────

async function realGenerate(base64Image, stylePrompt, customPrompt, intensity) {
  const prompt = customPrompt ? `${stylePrompt}, ${customPrompt}` : stylePrompt;

  const response = await fetch(`${API_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image, prompt, intensity: intensity / 100 }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Generation failed (${response.status})`);
  }

  const data = await response.json();
  return data.image;
}

// ── Public API ──────────────────────────────────────────────

export async function generateClipart(base64Image, stylePrompt, customPrompt = '', intensity = 75) {
  if (MOCK_MODE) {
    // Extract style id from prompt for logging
    return mockGenerate(base64Image, stylePrompt);
  }
  return realGenerate(base64Image, stylePrompt, customPrompt, intensity);
}

export async function generateBatchClipart(base64Image, styles, customPrompt = '', intensity = 75, onProgress = () => {}) {
  const results = {};
  const promises = styles.map(async (style) => {
    try {
      onProgress(style.id, 'loading');
      const imageBase64 = await generateClipart(base64Image, style.prompt, customPrompt, intensity);
      results[style.id] = { success: true, imageBase64 };
      onProgress(style.id, 'done', imageBase64);
    } catch (error) {
      results[style.id] = { success: false, error: error.message };
      onProgress(style.id, 'error', null, error.message);
    }
  });
  await Promise.allSettled(promises);
  return results;
}

export async function saveToCache(base64, styleId) {
  const filename = `clipart_${styleId}_${Date.now()}.png`;
  const fileUri = `${FileSystem.cacheDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return fileUri;
}

export async function checkBackendHealth() {
  if (MOCK_MODE) return true;
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return response.ok;
  } catch { return false; }
}

export default { generateClipart, generateBatchClipart, saveToCache, checkBackendHealth };
