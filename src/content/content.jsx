// Content Script - All dependencies inlined (Manifest V3 doesn't support imports in content scripts)

// CONFIG - API key will be loaded from chrome.storage at runtime
const CONFIG = {
    OPENAI_API_KEY: '', // Loaded at runtime from chrome.storage (never commit actual keys!)
    OPENAI_MODEL: 'gpt-4o-mini',
    MAX_TOKENS: 2000,
    DEBOUNCE_DELAY: 1500,
    MAX_TEXT_LENGTH: 5000,
};

// Debounce function - Inlined
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Content Script - Monitors text inputs and displays grammar errors
 */
class GrammarAssistant {
    constructor() {
        this.activeElements = new Map();
        this.currentTooltip = null;
        this.checkingIndicator = null;
        this.isEnabled = true;
        this.init();
    }

    init() {
        console.log('Grammar Assistant initialized');

        // Monitor all text inputs
        this.monitorTextInputs();

        // Listen for dynamic content
        this.observeDOM();

        // Handle clicks outside tooltips
        document.addEventListener('click', (e) => {
            if (this.currentTooltip && !e.target.closest('.grammar-tooltip')) {
                this.hideTooltip();
            }
        });
    }

    /**
     * Monitor all text input elements
     */
    monitorTextInputs() {
        // Find all text inputs
        const inputs = document.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]');

        inputs.forEach(element => {
            if (!this.activeElements.has(element)) {
                this.attachToElement(element);
            }
        });
    }

    /**
     * Attach event listeners to an element
     */
    attachToElement(element) {
        const textId = 'text-' + Math.random().toString(36).substr(2, 9);

        const debouncedCheck = debounce(() => {
            this.checkText(element, textId);
        }, CONFIG.DEBOUNCE_DELAY);

        element.addEventListener('input', debouncedCheck);
        element.addEventListener('focus', debouncedCheck);

        this.activeElements.set(element, {
            textId,
            debouncedCheck,
            errors: [],
        });
    }

    /**
     * Check text for grammar errors
     */
    async checkText(element, textId) {
        if (!this.isEnabled) return;

        const text = this.getTextContent(element);

        if (!text || text.trim().length === 0) {
            this.clearErrors(element);
            return;
        }

        if (text.length > CONFIG.MAX_TEXT_LENGTH) {
            console.log('Text too long, skipping check');
            return;
        }

        // Show checking indicator
        this.showCheckingIndicator();

        try {
            const response = await chrome.runtime.sendMessage({
                action: 'checkGrammar',
                text: text,
                textId: textId,
            });

            this.hideCheckingIndicator();

            // Validate response
            if (!response) {
                console.log('No response from background worker');
                this.clearErrors(element);
                return;
            }

            if (response.error) {
                console.error('API Error:', response.error);
                this.clearErrors(element);
                return;
            }

            if (response.errors && Array.isArray(response.errors) && response.errors.length > 0) {
                this.displayErrors(element, response.errors);
            } else {
                this.clearErrors(element);
            }
        } catch (error) {
            console.error('Error checking grammar:', error);
            this.hideCheckingIndicator();
            this.clearErrors(element);
        }
    }

    /**
     * Get text content from element
     */
    getTextContent(element) {
        if (element.isContentEditable) {
            return element.innerText;
        }
        return element.value;
    }

    /**
     * Display errors on the element
     */
    displayErrors(element, errors) {
        const elementData = this.activeElements.get(element);
        if (!elementData) return;

        elementData.errors = errors;

        // Create overlay with underlined text for ALL types of inputs
        this.createErrorOverlay(element, errors);
    }

    /**
     * Create Grammarly-style error overlay with inline underlines
     */
    createErrorOverlay(element, errors) {
        // Remove old overlay if exists
        const oldOverlay = element.parentNode?.querySelector('.grammar-overlay-container');
        if (oldOverlay) {
            oldOverlay.remove();
        }

        if (errors.length === 0) return;

        const text = this.getTextContent(element);

        // Get computed styles to match exactly
        const computedStyle = window.getComputedStyle(element);

        // Create overlay container
        const overlay = document.createElement('div');
        overlay.className = 'grammar-overlay-container';
        overlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            pointer-events: none;
            z-index: 10;
            overflow: hidden;
            white-space: pre-wrap;
            word-wrap: break-word;
            font-family: ${computedStyle.fontFamily};
            font-size: ${computedStyle.fontSize};
            font-weight: ${computedStyle.fontWeight};
            line-height: ${computedStyle.lineHeight};
            padding: ${computedStyle.padding};
            padding-top: ${computedStyle.paddingTop};
            padding-bottom: ${computedStyle.paddingBottom};
            padding-left: ${computedStyle.paddingLeft};
            padding-right: ${computedStyle.paddingRight};
            border: ${computedStyle.borderWidth} solid transparent;
            margin: 0;
            text-align: ${computedStyle.textAlign};
            letter-spacing: ${computedStyle.letterSpacing};
            color: transparent;
        `;

        // Adjust element z-index to be below overlay
        if (!element.style.position || element.style.position === 'static') {
            element.style.position = 'relative';
        }
        if (!element.style.zIndex) {
            element.style.zIndex = '1';
        }

        // Build HTML with underlined errors
        let html = '';
        let lastIndex = 0;

        // Sort errors by start position
        const sortedErrors = errors.filter(e => e.start !== undefined && e.end !== undefined)
            .sort((a, b) => a.start - b.start);

        sortedErrors.forEach((error, index) => {
            // Add text before error
            if (error.start > lastIndex) {
                html += this.escapeHtml(text.substring(lastIndex, error.start));
            }

            // Color based on type
            const colors = {
                spelling: '#ef4444',    // Red underline
                grammar: '#ef4444',     // Red underline
                clarity: '#3b82f6',     // Blue underline
                style: '#3b82f6',       // Blue underline
                engagement: '#3b82f6'   // Blue underline
            };
            const color = colors[error.type] || '#ef4444';

            // Add underlined error text
            const errorText = text.substring(error.start, error.end);
            html += `<span class="grammar-error-underline" data-error-index="${index}" style="
                border-bottom: 2px solid ${color};
                cursor: pointer;
                pointer-events: auto;
                position: relative;
                background: ${error.type === 'spelling' || error.type === 'grammar' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'};
            ">${this.escapeHtml(errorText)}</span>`;

            lastIndex = error.end;
        });

        // Add remaining text
        if (lastIndex < text.length) {
            html += this.escapeHtml(text.substring(lastIndex));
        }

        overlay.innerHTML = html;

        // Position overlay relative to element
        const parent = element.parentNode;
        if (parent) {
            const originalPosition = window.getComputedStyle(parent).position;
            if (originalPosition === 'static') {
                parent.style.position = 'relative';
            }
            parent.insertBefore(overlay, element);
        }

        // Add click handlers to underlined text
        overlay.querySelectorAll('.grammar-error-underline').forEach((span, index) => {
            span.addEventListener('click', (e) => {
                e.stopPropagation();
                const errorIndex = parseInt(span.getAttribute('data-error-index'));
                const error = sortedErrors[errorIndex];
                this.showInlineTooltip(error, span, element);
            });
        });
    }

    /**
     * Show inline tooltip next to underlined text
     */
    showInlineTooltip(error, targetSpan, originalElement) {
        this.hideTooltip();

        const tooltip = document.createElement('div');
        tooltip.className = 'grammar-inline-tooltip';

        const colors = {
            spelling: '#ef4444',
            grammar: '#ef4444',
            clarity: '#3b82f6',
            style: '#3b82f6',
            engagement: '#3b82f6'
        };
        const color = colors[error.type] || '#ef4444';

        tooltip.style.cssText = `
            position: fixed;
            background: white;
            border: 2px solid ${color};
            border-radius: 12px;
            padding: 16px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.15);
            z-index: 999999;
            max-width: 350px;
            font-family: 'Inter', -apple-system, sans-serif;
        `;

        tooltip.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <span style="background: ${color}; color: white; padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; text-transform: uppercase;">${error.type}</span>
                <button class="grammar-tooltip-close" style="margin-left: auto; background: none; border: none; font-size: 20px; cursor: pointer; color: #94a3b8;">×</button>
            </div>
            <div style="color: #1e293b; font-size: 14px; margin-bottom: 12px;">${error.message}</div>
            ${error.original ? `<div style="background: rgba(239, 68, 68, 0.1); padding: 8px; border-radius: 6px; margin-bottom: 8px; font-size: 13px; color: #dc2626; text-decoration: line-through;">${this.escapeHtml(error.original)}</div>` : ''}
            ${error.suggestion ? `
                <div style="background: rgba(16, 185, 129, 0.1); padding: 8px; border-radius: 6px; margin-bottom: 12px; font-size: 13px; color: #059669; font-weight: 500; display: flex; align-items: center; gap: 8px;">
                    <span>→</span>
                    <span>${this.escapeHtml(error.suggestion)}</span>
                </div>
            ` : ''}
            <div style="display: flex; gap: 8px;">
                <button class="apply-fix-btn" style="background: ${color}; color: white; border: none; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; flex: 1;">Apply Fix</button>
                <button class="ignore-btn" style="background: #f1f5f9; color: #64748b; border: none; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer;">Ignore</button>
            </div>
        `;

        document.body.appendChild(tooltip);

        // Position tooltip near the underlined text
        const rect = targetSpan.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();

        let top = rect.bottom + 10;
        let left = rect.left;

        // Keep tooltip on screen
        if (left + tooltipRect.width > window.innerWidth) {
            left = window.innerWidth - tooltipRect.width - 20;
        }
        if (top + tooltipRect.height > window.innerHeight) {
            top = rect.top - tooltipRect.height - 10;
        }

        tooltip.style.left = left + 'px';
        tooltip.style.top = top + 'px';

        // Event listeners
        tooltip.querySelector('.grammar-tooltip-close').addEventListener('click', () => {
            this.hideTooltip();
        });

        tooltip.querySelector('.apply-fix-btn').addEventListener('click', () => {
            this.applyFix(originalElement, error);
            this.hideTooltip();
        });

        tooltip.querySelector('.ignore-btn').addEventListener('click', () => {
            this.hideTooltip();
        });

        this.currentTooltip = tooltip;
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Display inline errors in contenteditable elements (legacy method)
     */
    displayInlineErrors(element, errors) {
        // Store cursor position
        const selection = window.getSelection();
        const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
        const cursorPosition = range ? range.startOffset : 0;

        // Clear existing highlights
        const existingHighlights = element.querySelectorAll('.grammar-error-highlight');
        existingHighlights.forEach(el => {
            const parent = el.parentNode;
            parent.replaceChild(document.createTextNode(el.textContent), el);
            parent.normalize();
        });

        // Add error indicators as data attribute
        element.setAttribute('data-grammar-errors', JSON.stringify(errors));

        // Add click listener to show errors
        if (!element.hasAttribute('data-grammar-listener')) {
            element.setAttribute('data-grammar-listener', 'true');
            element.addEventListener('click', (e) => {
                const errorsData = element.getAttribute('data-grammar-errors');
                if (errorsData) {
                    const errors = JSON.parse(errorsData);
                    if (errors.length > 0) {
                        this.showTooltip(errors[0], e.target, e.pageX, e.pageY);
                    }
                }
            });
        }
    }

    /**
     * Show error indicator for regular inputs
     */
    showErrorIndicator(element, errors) {
        // Remove old indicators
        const oldIndicator = element.parentNode.querySelector('.grammar-error-badge-container');
        if (oldIndicator) {
            oldIndicator.remove();
        }

        // Count errors by type
        const errorsByType = {};
        errors.forEach(error => {
            const type = error.type || 'grammar';
            errorsByType[type] = (errorsByType[type] || 0) + 1;
        });

        // Create visual indicator container
        const container = document.createElement('div');
        container.className = 'grammar-error-badge-container';
        container.style.cssText = `
            position: absolute;
            bottom: 5px;
            right: 10px;
            display: flex;
            gap: 4px;
            z-index: 999997;
            pointer-events: auto;
        `;

        // Add badge for each error type
        Object.entries(errorsByType).forEach(([type, count]) => {
            const badge = document.createElement('div');
            badge.className = `grammar-error-badge grammar-error-badge-${type}`;

            // Color coding
            const colors = {
                spelling: '#ef4444',    // Red for errors
                grammar: '#ef4444',     // Red for errors
                clarity: '#3b82f6',     // Blue for improvements
                style: '#3b82f6',       // Blue for improvements
                engagement: '#3b82f6'   // Blue for improvements
            };

            const color = colors[type] || '#ef4444';

            badge.style.cssText = `
                background: ${color};
                color: white;
                padding: 4px 10px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
                font-family: 'Inter', sans-serif;
                box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                pointer-events: auto;
                cursor: pointer;
                transition: all 0.2s;
            `;
            badge.textContent = `${count} ${type}`;
            badge.title = `Click to see ${type} suggestions`;

            // Add click handler to badge
            badge.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                this.showAllErrorsModal(element, errors, e);
            });

            // Add hover effect
            badge.addEventListener('mouseenter', () => {
                badge.style.transform = 'translateY(-2px)';
                badge.style.boxShadow = '0 4px 8px rgba(0,0,0,0.3)';
            });
            badge.addEventListener('mouseleave', () => {
                badge.style.transform = 'translateY(0)';
                badge.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
            });

            container.appendChild(badge);
        });

        // Position relative to element
        const parent = element.parentNode;
        if (!parent) {
            console.warn('No parent element found for error badges');
            // Fall back to simple border
            const hasErrors = errors.some(e => e.type === 'spelling' || e.type === 'grammar');
            element.style.borderBottom = hasErrors ? '2px solid #ef4444' : '2px solid #3b82f6';
            return;
        }

        try {
            parent.style.position = parent.style.position || 'relative';
            parent.appendChild(container);
        } catch (e) {
            console.warn('Could not append badge container:', e);
        }

        // Add enhanced border
        const hasErrors = errors.some(e => e.type === 'spelling' || e.type === 'grammar');
        const hasImprovements = errors.some(e => e.type === 'clarity' || e.type === 'style' || e.type === 'engagement');

        if (hasErrors && hasImprovements) {
            element.style.borderBottom = '2px solid';
            element.style.borderImage = 'linear-gradient(to right, #ef4444 50%, #3b82f6 50%) 1';
        } else if (hasErrors) {
            element.style.borderBottom = '2px solid #ef4444';
        } else {
            element.style.borderBottom = '2px solid #3b82f6';
        }

        // Add click listener
        if (!element.hasAttribute('data-grammar-listener')) {
            element.setAttribute('data-grammar-listener', 'true');
            element.addEventListener('click', (e) => {
                const elementData = this.activeElements.get(element);
                if (elementData && elementData.errors.length > 0) {
                    this.showAllErrorsModal(element, elementData.errors, e);
                }
            });
        }
    }

    /**
     * Show modal with all errors
     */
    showAllErrorsModal(element, errors, event) {
        this.hideTooltip();

        const modal = document.createElement('div');
        modal.className = 'grammar-errors-modal';
        modal.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            max-width: 500px;
            max-height: 80vh;
            overflow-y: auto;
            background: rgba(15, 23, 42, 0.98);
            backdrop-filter: blur(12px);
            color: #f1f5f9;
            border-radius: 16px;
            padding: 20px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            z-index: 999999;
            border: 1px solid rgba(255, 255, 255, 0.1);
            font-family: 'Inter', sans-serif;
        `;

        // Header
        const header = document.createElement('div');
        header.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;';
        header.innerHTML = `
            <h3 style="margin: 0; font-size: 18px; font-weight: 700;">Writing Suggestions</h3>
            <button class="modal-close" style="background: none; border: none; color: #94a3b8; font-size: 24px; cursor: pointer; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 8px; transition: all 0.2s;">×</button>
        `;
        modal.appendChild(header);

        // Errors list
        errors.forEach((error, index) => {
            const errorCard = this.createErrorCard(error, element, index);
            modal.appendChild(errorCard);
        });

        document.body.appendChild(modal);

        // Close button
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });

        // Click outside to close
        setTimeout(() => {
            document.addEventListener('click', function closeModal(e) {
                if (!modal.contains(e.target)) {
                    modal.remove();
                    document.removeEventListener('click', closeModal);
                }
            });
        }, 100);

        this.currentTooltip = modal;
    }

    /**
     * Create error card for modal
     */
    createErrorCard(error, element, index) {
        const card = document.createElement('div');
        const colors = {
            spelling: '#ef4444',
            grammar: '#ef4444',
            clarity: '#3b82f6',
            style: '#3b82f6',
            engagement: '#3b82f6'
        };
        const color = colors[error.type] || '#ef4444';

        card.style.cssText = `
            background: rgba(255, 255, 255, 0.05);
            border-left: 3px solid ${color};
            border-radius: 8px;
            padding: 12px;
            margin-bottom: 12px;
        `;

        card.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <span style="background: ${color}; color: white; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; text-transform: uppercase;">${error.type}</span>
                <span style="color: #cbd5e1; font-size: 13px;">${error.message}</span>
            </div>
            ${error.original ? `<div style="background: rgba(239, 68, 68, 0.15); padding: 8px; border-radius: 6px; margin-bottom: 8px; font-size: 13px; color: #fca5a5; font-family: monospace;">${error.original}</div>` : ''}
            ${error.suggestion ? `<div style="background: rgba(16, 185, 129, 0.15); padding: 8px; border-radius: 6px; margin-bottom: 8px; font-size: 13px; color: #6ee7b7; font-family: monospace; display: flex; align-items: center; gap: 8px;"><span>→</span><span>${error.suggestion}</span></div>` : ''}
            <button class="apply-fix-${index}" style="background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%); color: white; border: none; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s;">Apply Fix</button>
        `;

        // Apply fix button
        setTimeout(() => {
            const fixBtn = card.querySelector(`.apply-fix-${index}`);
            if (fixBtn) {
                fixBtn.addEventListener('click', () => {
                    this.applyFix(element, error);
                    this.hideTooltip();
                });
            }
        }, 0);

        return card;
    }

    /**
     * Show tooltip with error details
     */
    showTooltip(error, targetElement, x, y) {
        this.hideTooltip();

        const tooltip = document.createElement('div');
        tooltip.className = 'grammar-tooltip';
        tooltip.innerHTML = `
      <div class="grammar-tooltip-header">
        <span class="grammar-tooltip-badge ${error.type}">${error.type}</span>
        <button class="grammar-tooltip-close">×</button>
      </div>
      <div class="grammar-tooltip-message">${error.message}</div>
      ${error.original ? `<div class="grammar-tooltip-original">${error.original}</div>` : ''}
      ${error.suggestion ? `
        <div class="grammar-tooltip-suggestion">
          <span class="grammar-tooltip-suggestion-icon">→</span>
          <span>${error.suggestion}</span>
        </div>
      ` : ''}
      <div class="grammar-tooltip-actions">
        <button class="grammar-tooltip-btn grammar-tooltip-btn-primary">Apply Fix</button>
        <button class="grammar-tooltip-btn grammar-tooltip-btn-secondary">Ignore</button>
      </div>
    `;

        document.body.appendChild(tooltip);

        // Position tooltip
        const rect = tooltip.getBoundingClientRect();
        tooltip.style.left = Math.min(x, window.innerWidth - rect.width - 20) + 'px';
        tooltip.style.top = (y + 10) + 'px';

        // Add event listeners
        tooltip.querySelector('.grammar-tooltip-close').addEventListener('click', () => {
            this.hideTooltip();
        });

        tooltip.querySelector('.grammar-tooltip-btn-primary').addEventListener('click', () => {
            this.applyFix(targetElement, error);
            this.hideTooltip();
        });

        tooltip.querySelector('.grammar-tooltip-btn-secondary').addEventListener('click', () => {
            this.hideTooltip();
        });

        this.currentTooltip = tooltip;
    }

    /**
     * Hide current tooltip
     */
    hideTooltip() {
        if (this.currentTooltip) {
            this.currentTooltip.remove();
            this.currentTooltip = null;
        }
    }

    /**
     * Apply suggested fix
     */
    applyFix(element, error) {
        const text = this.getTextContent(element);

        if (error.original && error.suggestion) {
            const newText = text.replace(error.original, error.suggestion);

            if (element.isContentEditable) {
                element.innerText = newText;
            } else {
                element.value = newText;
            }

            // Immediately clear old overlay for instant feedback
            const oldOverlay = element.parentNode?.querySelector('.grammar-overlay-container');
            if (oldOverlay) {
                oldOverlay.remove();
            }

            // Trigger input event
            element.dispatchEvent(new Event('input', { bubbles: true }));

            // Recheck after fix (shorter delay for better UX)
            const elementData = this.activeElements.get(element);
            if (elementData) {
                setTimeout(() => {
                    this.checkText(element, elementData.textId);
                }, 300);
            }
        }
    }

    /**
     * Clear errors from element
     */
    clearErrors(element) {
        const elementData = this.activeElements.get(element);
        if (elementData) {
            elementData.errors = [];
        }

        element.style.borderBottom = '';
        element.removeAttribute('title');
        element.removeAttribute('data-grammar-errors');

        const highlights = element.querySelectorAll('.grammar-error-highlight');
        highlights.forEach(el => {
            const parent = el.parentNode;
            parent.replaceChild(document.createTextNode(el.textContent), el);
            parent.normalize();
        });
    }

    /**
     * Show checking indicator
     */
    showCheckingIndicator() {
        if (this.checkingIndicator) return;

        const indicator = document.createElement('div');
        indicator.className = 'grammar-checking-indicator';
        indicator.innerHTML = `
      <div class="grammar-checking-spinner"></div>
      <span>Checking grammar...</span>
    `;

        document.body.appendChild(indicator);
        this.checkingIndicator = indicator;
    }

    /**
     * Hide checking indicator
     */
    hideCheckingIndicator() {
        if (this.checkingIndicator) {
            this.checkingIndicator.remove();
            this.checkingIndicator = null;
        }
    }

    /**
     * Observe DOM for new input elements
     */
    observeDOM() {
        const observer = new MutationObserver(() => {
            this.monitorTextInputs();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
        });
    }
}

// Initialize the assistant
const assistant = new GrammarAssistant();

// Listen for enable/disable messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggleExtension') {
        assistant.isEnabled = request.enabled;
        sendResponse({ success: true });
    }
});
