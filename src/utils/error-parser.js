/**
 * Parse OpenAI response and extract structured grammar errors
 * @param {string} text - Original text that was checked
 * @param {string} aiResponse - Response from OpenAI
 * @returns {Array} Array of error objects
 */
export function parseGrammarErrors(text, aiResponse) {
    try {
        // Try to parse JSON response
        const parsed = JSON.parse(aiResponse);

        if (Array.isArray(parsed)) {
            return parsed.map(error => ({
                type: error.type || 'grammar',
                message: error.message || 'Error detected',
                suggestion: error.suggestion || '',
                start: error.start || 0,
                end: error.end || 0,
                original: error.original || '',
                severity: error.severity || 'medium',
            }));
        }
    } catch (e) {
        // If JSON parsing fails, try to extract errors from text
        console.log('Parsing text-based response');
    }

    return [];
}

/**
 * Get color for error type
 * @param {string} type - Error type
 * @returns {string} Color code
 */
export function getErrorColor(type) {
    const colors = {
        spelling: '#ef4444',
        grammar: '#3b82f6',
        clarity: '#f59e0b',
        style: '#8b5cf6',
        engagement: '#10b981',
    };
    return colors[type] || colors.grammar;
}

/**
 * Get error type label
 * @param {string} type - Error type
 * @returns {string} Human-readable label
 */
export function getErrorLabel(type) {
    const labels = {
        spelling: 'Spelling',
        grammar: 'Grammar',
        clarity: 'Clarity',
        style: 'Style',
        engagement: 'Engagement',
    };
    return labels[type] || 'Grammar';
}
