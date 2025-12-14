import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './popup.css';

function Popup() {
    const [enabled, setEnabled] = useState(true);
    const [stats, setStats] = useState({
        errorsFound: 0,
        wordsChecked: 0,
        checksToday: 0,
    });

    useEffect(() => {
        // Load state from storage
        chrome.storage.local.get(['enabled', 'stats'], (result) => {
            if (result.enabled !== undefined) {
                setEnabled(result.enabled);
            }
            if (result.stats) {
                setStats(result.stats);
            }
        });
    }, []);

    const toggleEnabled = () => {
        const newEnabled = !enabled;
        setEnabled(newEnabled);

        // Save to storage
        chrome.storage.local.set({ enabled: newEnabled });

        // Notify content scripts
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'toggleExtension',
                    enabled: newEnabled,
                }).catch(() => {
                    // Tab might not have content script yet
                });
            }
        });
    };

    return (
        <div className="popup-container">
            {/* Header */}
            <div className="popup-header">
                <div className="popup-logo">
                    <div className="popup-logo-icon">✓</div>
                    <div className="popup-logo-text">
                        <div className="popup-logo-title">AI Grammar Assistant</div>
                        <div className="popup-logo-subtitle">Powered by OpenAI</div>
                    </div>
                </div>
            </div>

            {/* Status Toggle */}
            <div className="popup-status">
                <div className="popup-status-info">
                    <div className="popup-status-label">Extension Status</div>
                    <div className={`popup-status-indicator ${enabled ? 'active' : 'inactive'}`}>
                        {enabled ? 'Active' : 'Paused'}
                    </div>
                </div>
                <button
                    className={`toggle-switch ${enabled ? 'active' : ''}`}
                    onClick={toggleEnabled}
                >
                    <div className="toggle-slider"></div>
                </button>
            </div>

            {/* Statistics */}
            <div className="popup-stats">
                <div className="popup-stats-title">Today's Activity</div>
                <div className="popup-stats-grid">
                    <div className="popup-stat-card">
                        <div className="popup-stat-icon">🎯</div>
                        <div className="popup-stat-value">{stats.errorsFound}</div>
                        <div className="popup-stat-label">Errors Found</div>
                    </div>
                    <div className="popup-stat-card">
                        <div className="popup-stat-icon">📝</div>
                        <div className="popup-stat-value">{stats.wordsChecked}</div>
                        <div className="popup-stat-label">Words Checked</div>
                    </div>
                    <div className="popup-stat-card">
                        <div className="popup-stat-icon">⚡</div>
                        <div className="popup-stat-value">{stats.checksToday}</div>
                        <div className="popup-stat-label">Checks Ran</div>
                    </div>
                </div>
            </div>

            {/* Features */}
            <div className="popup-features">
                <div className="popup-feature-item">
                    <div className="popup-feature-icon" style={{ background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)' }}>
                        <span>Aa</span>
                    </div>
                    <div className="popup-feature-text">
                        <div className="popup-feature-title">Spelling</div>
                        <div className="popup-feature-desc">Catch typos instantly</div>
                    </div>
                </div>
                <div className="popup-feature-item">
                    <div className="popup-feature-icon" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)' }}>
                        <span>✓</span>
                    </div>
                    <div className="popup-feature-text">
                        <div className="popup-feature-title">Grammar</div>
                        <div className="popup-feature-desc">Perfect your syntax</div>
                    </div>
                </div>
                <div className="popup-feature-item">
                    <div className="popup-feature-icon" style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}>
                        <span>💡</span>
                    </div>
                    <div className="popup-feature-text">
                        <div className="popup-feature-title">Style & Clarity</div>
                        <div className="popup-feature-desc">Write with confidence</div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="popup-footer">
                <p>Start typing anywhere to see magic happen ✨</p>
            </div>
        </div>
    );
}

// Mount React app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Popup />);
