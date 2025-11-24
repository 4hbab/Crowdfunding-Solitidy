// Utility functions for the CrowdFunding DApp

/**
 * Format Wei to ETH with specified decimal places
 * @param {string|BigNumber} wei - Amount in Wei
 * @param {number} decimals - Number of decimal places (default: 4)
 * @returns {string} Formatted ETH string
 */
function formatEther(wei, decimals = 4) {
    if (!wei) return '0';
    const eth = ethers.utils.formatEther(wei);
    return parseFloat(eth).toFixed(decimals);
}

/**
 * Parse ETH to Wei
 * @param {string} eth - Amount in ETH
 * @returns {BigNumber} Amount in Wei
 */
function parseEther(eth) {
    return ethers.utils.parseEther(eth.toString());
}

/**
 * Format Unix timestamp to readable date
 * @param {number} timestamp - Unix timestamp in seconds
 * @returns {string} Formatted date string
 */
function formatDate(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Get time remaining until deadline
 * @param {number} deadline - Unix timestamp in seconds
 * @returns {string} Human-readable time remaining
 */
function getTimeRemaining(deadline) {
    const now = Math.floor(Date.now() / 1000); const diff = deadline - now;
    
    if (diff <= 0) return 'Ended';
    
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}

/**
 * Calculate funding progress percentage
 * @param {string|BigNumber} raised - Amount raised
 * @param {string|BigNumber} goal - Goal amount
 * @returns {number} Percentage (0-100)
 */
function calculateProgress(raised, goal) {
    if (!goal || goal == 0) return 0;
    const raisedNum = parseFloat(ethers.utils.formatEther(raised));
    const goalNum = parseFloat(ethers.utils.formatEther(goal));
    const percentage = (raisedNum / goalNum) * 100;
    return Math.min(percentage, 100); // Cap at 100%
}

/**
 * Shorten Ethereum address for display
 * @param {string} address - Full Ethereum address
 * @param {number} startChars - Number of chars to show at start
 * @param {number} endChars - Number of chars to show at end
 * @returns {string} Shortened address
 */
function shortenAddress(address, startChars = 6, endChars = 4) {
    if (!address) return '';
    return `${address.substring(0, startChars)}...${address.substring(address.length - endChars)}`;
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 */
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showNotification('Copied to clipboard!', 'success');
    } catch (err) {
        console.error('Failed to copy:', err);
        showNotification('Failed to copy', 'error');
    }
}

/**
 * Show toast notification
 * @param {string} message - Notification message
 * @param {string} type - Notification type: 'success', 'error', 'info', 'warning'
 * @param {number} duration - Duration in milliseconds
 */
function showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${getNotificationIcon(type)}</span>
            <span class="notification-message">${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Auto remove
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

/**
 * Get icon for notification type
 * @param {string} type - Notification type
 * @returns {string} Icon emoji/character
 */
function getNotificationIcon(type) {
    switch (type) {
        case 'success': return '✓';
        case 'error': return '✕';
        case 'warning': return '⚠';
        case 'info': return 'ℹ';
        default: return '';
    }
}

/**
 * Show loading overlay
 * @param {string} message - Loading message
 */
function showLoading(message = 'Processing transaction...') {
    let overlay = document.getElementById('loading-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.className = 'loading-overlay';
        document.body.appendChild(overlay);
    }
    
    overlay.innerHTML = `
        <div class="loading-content">
            <div class="loading-spinner"></div>
            <p>${message}</p>
        </div>
    `;
    overlay.style.display = 'flex';
}

/**
 * Hide loading overlay
 */
function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

/**
 * Validate Ethereum address
 * @param {string} address - Address to validate
 * @returns {boolean} True if valid
 */
function isValidAddress(address) {
    return ethers.utils.isAddress(address);
}

/**
 * Get campaign status badge info
 * @param {Object} campaign - Campaign object
 * @returns {Object} Badge info with text and class
 */
function getCampaignStatus(campaign) {
    if (campaign.hasEnded) {
        if (campaign.isSuccessful && campaign.withdrawn) {
            return { text: 'Completed', class: 'status-completed' };
        } else if (campaign.isSuccessful) {
            return { text: 'Successful', class: 'status-successful' };
        } else {
            return { text: 'Failed', class: 'status-failed' };
        }
    } else {
        return { text: 'Active', class: 'status-active' };
    }
}

/**
 * Validate campaign form inputs
 * @param {string} title - Campaign title
 * @param {string} description - Campaign description
 * @param {string} goalAmount - Goal amount in ETH
 * @param {string} duration - Duration in days
 * @returns {Object} Validation result with isValid and error message
 */
function validateCampaignForm(title, description, goalAmount, duration) {
    if (!title || title.trim().length === 0) {
        return { isValid: false, error: 'Title is required' };
    }
    
    if (!description || description.trim().length === 0) {
        return { isValid: false, error: 'Description is required' };
    }
    
    if (!goalAmount || parseFloat(goalAmount) <= 0) {
        return { isValid: false, error: 'Goal amount must be greater than 0' };
    }
    
    if (!duration || parseInt(duration) <= 0) {
        return { isValid: false, error: 'Duration must be greater than 0 days' };
    }
    
    return { isValid: true };
}

/**
 * Handle transaction error and show user-friendly message
 * @param {Error} error - Error object from transaction
 */
function handleTransactionError(error) {
    console.error('Transaction error:', error);
    
    let message = 'Transaction failed';
    
    if (error.code === 4001) {
        message = 'Transaction rejected by user';
    } else if (error.code === -32603) {
        message = 'Insufficient funds';
    } else if (error.message) {
        // Try to extract revert reason
        const match = error.message.match(/reason="([^"]+)"/);
        if (match) {
            message = match[1];
        } else if (error.message.includes('insufficient funds')) {
            message = 'Insufficient funds for transaction';
        }
    }
    
    showNotification(message, 'error', 5000);
    hideLoading();
}

/**
 * Format large numbers with commas
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
