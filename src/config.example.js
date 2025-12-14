// Example configuration - Copy this to src/config.js and add your API key
// src/config.js is gitignored for security

export const CONFIG = {
  OPENAI_API_KEY: 'your-openai-api-key-here',
  OPENAI_MODEL: 'gpt-4o-mini', // Using cost-effective model
  MAX_TOKENS: 2000,
  DEBOUNCE_DELAY: 1500, // Wait 1.5s after typing stops
  MAX_TEXT_LENGTH: 5000, // Limit to control costs
};
