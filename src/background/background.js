import { OpenAIClient } from '../utils/openai-client.js';

// Initialize OpenAI client
const aiClient = new OpenAIClient();

// Store for managing state
const state = {
    enabled: true,
    checking: false,
    cache: new Map(), // Cache results to avoid duplicate API calls
};

/**
 * Handle messages from content scripts
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'checkGrammar') {
        handleGrammarCheck(request.text, request.textId)
            .then(sendResponse)
            .catch(error => {
                console.error('Grammar check error:', error);
                sendResponse({ errors: [], error: error.message });
            });
        return true; // Keep channel open for async response
    }

    if (request.action === 'getState') {
        sendResponse(state);
        return true;
    }

    if (request.action === 'setState') {
        Object.assign(state, request.state);
        sendResponse({ success: true });
        return true;
    }

    if (request.action === 'getStatistics') {
        aiClient.getStatistics(request.text)
            .then(sendResponse)
            .catch(error => {
                console.error('Statistics error:', error);
                sendResponse({ error: error.message });
            });
        return true;
    }
});

/**
 * Handle grammar checking with caching
 */
async function handleGrammarCheck(text, textId) {
    if (!state.enabled) {
        return { errors: [] };
    }

    if (!text || text.trim().length === 0) {
        return { errors: [] };
    }

    // Check cache first
    const cacheKey = text.trim();
    if (state.cache.has(cacheKey)) {
        console.log('Returning cached result');
        return { errors: state.cache.get(cacheKey) };
    }

    try {
        state.checking = true;
        const errors = await aiClient.checkGrammar(text);

        // Cache the result
        state.cache.set(cacheKey, errors);

        // Limit cache size
        if (state.cache.size > 50) {
            const firstKey = state.cache.keys().next().value;
            state.cache.delete(firstKey);
        }

        state.checking = false;
        return { errors, textId };
    } catch (error) {
        state.checking = false;
        throw error;
    }
}

/**
 * Clear cache periodically
 */
setInterval(() => {
    if (state.cache.size > 20) {
        console.log('Clearing old cache entries');
        state.cache.clear();
    }
}, 5 * 60 * 1000); // Every 5 minutes

console.log('AI Grammar Assistant background service worker loaded');
