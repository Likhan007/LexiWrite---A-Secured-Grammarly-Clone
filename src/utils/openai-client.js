import { CONFIG } from '../config.js';

/**
 * OpenAI API Client for grammar checking
 */
export class OpenAIClient {
    constructor() {
        this.apiKey = CONFIG.OPENAI_API_KEY;
        this.model = CONFIG.OPENAI_MODEL;
        this.maxTokens = CONFIG.MAX_TOKENS;
    }

    /**
     * Check grammar and get suggestions
     * @param {string} text - Text to check
     * @returns {Promise<Array>} Array of errors
     */
    async checkGrammar(text) {
        if (!text || text.trim().length === 0) {
            return [];
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: `You are an expert grammar and writing assistant. Analyze the provided text and identify ALL errors including:
- Spelling mistakes
- Grammar errors
- Clarity issues
- Style improvements
- Engagement opportunities

Return your response as a JSON array where each error object has:
{
  "type": "spelling|grammar|clarity|style|engagement",
  "message": "Brief explanation of the error",
  "suggestion": "Corrected text or suggestion",
  "original": "The problematic text from the original",
  "start": character position where error starts,
  "end": character position where error ends,
  "severity": "high|medium|low"
}

Be thorough but focus on meaningful improvements. Return ONLY valid JSON array, no additional text.`,
                        },
                        {
                            role: 'user',
                            content: text,
                        },
                    ],
                    max_tokens: this.maxTokens,
                    temperature: 0.3,
                }),
            });

            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.status}`);
            }

            const data = await response.json();
            const content = data.choices[0]?.message?.content;

            if (!content) {
                return [];
            }

            // Parse the JSON response
            const errors = JSON.parse(content);
            return Array.isArray(errors) ? errors : [];

        } catch (error) {
            console.error('Error calling OpenAI API:', error);
            return [];
        }
    }

    /**
     * Get writing statistics
     * @param {string} text - Text to analyze
     * @returns {Promise<Object>} Statistics object
     */
    async getStatistics(text) {
        const words = text.split(/\s+/).filter(word => word.length > 0).length;
        const characters = text.length;
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;

        return {
            words,
            characters,
            sentences,
            readingTime: Math.ceil(words / 200), // Average reading speed
        };
    }
}
