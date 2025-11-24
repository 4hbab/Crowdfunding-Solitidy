// Main application logic
// This file handles wallet connection, UI updates, and user interactions

let provider = null;
let currentAccount = null;
let allCampaigns = [];
let currentFilter = 'all';

/* ========================================
   Initialization
   ======================================== */
window.addEventListener('DOMContentLoaded', async () => {
    console.log('CrowdChain DApp initialized');
    
    // Check if MetaMask is installed
    if (typeof window.ethereum === 'undefined') {
        showNotification('Please install MetaMask to use this DApp', 'warning', 5000);
        return;
    }
    
    // Setup event listeners
    setupEventListeners();
    
    // Check if already connected
    const accounts = await window.ethereum.request({ method: 'eth_accounts' });
    if (accounts.length > 0) {
        await connectWallet();
    }
    
    // Listen for account changes
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', () => window.location.reload());
});

/* ========================================
   Wallet Connection
   ======================================== */
async function connectWallet() {
    try {
        showLoading('Connecting wallet...');
        
        // Request account access
        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts'
        });
        
        currentAccount = accounts[0];
        
        // Initialize provider and contract
        provider = new ethers.providers.Web3Provider(window.ethereum);
        
        // Switch to Localhost network
        await switchNetwork();
        
        await initContract(provider);
        
        // Update UI
        updateWalletUI();
        
        // Load campaigns
        await loadCampaigns();
        
        // Setup event listeners for contract events
        setupContractEventListeners();
        
        hideLoading();
        showNotification('Wallet connected successfully!', 'success');
    } catch (error) {
        console.error('Error connecting wallet:', error);
        hideLoading();
        if (error.code !== 4001) { // User rejected
            showNotification('Failed to connect wallet', 'error');
        }
    }
}

async function switchNetwork() {
    // Default to Localhost for now, but could be made dynamic based on env
    const targetNetwork = CONFIG.NETWORKS.LOCALHOST;
    const targetChainId = targetNetwork.chainId;
    
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: targetChainId }],
        });
    } catch (switchError) {
        // This error code indicates that the chain has not been added to MetaMask.
        if (switchError.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [
                        {
                            chainId: targetChainId,
                            chainName: targetNetwork.name,
                            rpcUrls: [targetNetwork.rpcUrl],
                            nativeCurrency: {
                                name: 'Ether',
                                symbol: 'ETH',
                                decimals: 18
                            }
                        },
                    ],
                });
            } catch (addError) {
                console.error('Error adding network:', addError);
                showNotification('Failed to add Localhost network to MetaMask', 'error');
            }
        } else {
            console.error('Error switching network:', switchError);
            // Don't block connection if switch fails (user might be on correct network already but with different ID)
        }
    }
}

async function disconnectWallet() {
    currentAccount = null;
    provider = null;
    removeAllListeners();
    updateWalletUI();
    showNotification('Wallet disconnected', 'info');
}

function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        disconnectWallet();
    } else if (accounts[0] !== currentAccount) {
        window.location.reload();
    }
}

function updateWalletUI() {
    const connectBtn = document.getElementById('connect-wallet-btn');
    const walletInfo = document.getElementById('wallet-info');
    const addressEl = document.getElementById('wallet-address');
    
    if (currentAccount) {
        connectBtn.style.display = 'none';
        walletInfo.style.display = 'flex';
        addressEl.textContent = shortenAddress(currentAccount);
        addressEl.onclick = () => copyToClipboard(currentAccount);
    } else {
        connectBtn.style.display = 'inline-flex';
        walletInfo.style.display = 'none';
    }
}

/* ========================================
   Campaign Loading & Display
   ======================================== */
async function loadCampaigns() {
    try {
        showLoading('Loading campaigns...');
        
        allCampaigns = await getAllCampaigns();
        
        updateDashboardStats();
        displayCampaigns(allCampaigns);
        
        hideLoading();
    } catch (error) {
        console.error('Error loading campaigns:', error);
        hideLoading();
        showNotification(`Failed to load campaigns: ${error.message || error}`, 'error');
    }
}

function displayCampaigns(campaigns) {
    const grid = document.getElementById('campaigns-grid');
    const emptyState = document.getElementById('empty-state');
    
    // Filter campaigns based on current filter
    let filteredCampaigns = campaigns;
    if (currentFilter !== 'all') {
        filteredCampaigns = campaigns.filter(campaign => {
            if (currentFilter === 'active') return !campaign.hasEnded;
            if (currentFilter === 'successful') return campaign.isSuccessful && campaign.hasEnded;
            if (currentFilter === 'ended') return campaign.hasEnded;
            return true;
        });
    }
    
    if (filteredCampaigns.length === 0) {
        grid.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    grid.style.display = 'grid';
    emptyState.style.display = 'none';
    
    grid.innerHTML = filteredCampaigns.map(campaign => createCampaignCard(campaign)).join('');
}

function createCampaignCard(campaign) {
    const status = getCampaignStatus(campaign);
    const progress = calculateProgress(campaign.raisedAmount, campaign.goalAmount);
    
    return `
        <div class="campaign-card" onclick="openCampaignDetail(${campaign.id})">
            <div class="campaign-header">
                <h3 class="campaign-title">${escapeHtml(campaign.title)}</h3>
                <span class="badge ${status.class}">${status.text}</span>
            </div>
            <p class="campaign-description">${escapeHtml(campaign.description)}</p>
            <div class="campaign-progress">
                <div class="progress-info">
                    <span class="progress-percentage">${progress.toFixed(0)}%</span>
                    <span class="progress-label">funded</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
            </div>
            <div class="campaign-stats">
                <div class="stat">
                    <span class="stat-label-small">Raised</span>
                    <span class="stat-value-small">${formatEther(campaign.raisedAmount)} ETH</span>
                </div>
                <div class="stat">
                    <span class="stat-label-small">Goal</span>
                    <span class="stat-value-small">${formatEther(campaign.goalAmount)} ETH</span>
                </div>
                <div class="stat">
                    <span class="stat-label-small">Time Left</span>
                    <span class="stat-value-small">${getTimeRemaining(campaign.deadline)}</span>
                </div>
                <div class="stat">
                    <span class="stat-label-small">Creator</span>
                    <span class="stat-value-small">${shortenAddress(campaign.creator, 4, 3)}</span>
                </div>
            </div>
        </div>
    `;
}

function updateDashboardStats() {
    const totalCampaigns = allCampaigns.length;
    const activeCampaigns = allCampaigns.filter(c => !c.hasEnded).length;
    const totalFunded = allCampaigns.reduce((sum, c) => 
        sum + parseFloat(formatEther(c.raisedAmount)), 0
    );
    
    document.getElementById('total-campaigns').textContent = totalCampaigns;
    document.getElementById('active-campaigns').textContent = activeCampaigns;
    document.getElementById('total-funded').textContent = `${totalFunded.toFixed(2)} ETH`;
}

/* ========================================
   Create Campaign Modal
   ======================================== */
function openCreateCampaignModal() {
    if (!currentAccount) {
        showNotification('Please connect wallet first', 'warning');
        return;
    }
    
    const modal = document.getElementById('create-campaign-modal');
    modal.classList.add('active');
}

function closeCreateCampaignModal() {
    const modal = document.getElementById('create-campaign-modal');
    modal.classList.remove('active');
    document.getElementById('create-campaign-form').reset();
}

async function handleCreateCampaign(event) {
    event.preventDefault();
    
    const title = document.getElementById('campaign-title').value;
    const description = document.getElementById('campaign-description').value;
    const goal = document.getElementById('campaign-goal').value;
    const duration = document.getElementById('campaign-duration').value;
    
    // Validate
    const validation = validateCampaignForm(title, description, goal, duration);
    if (!validation.isValid) {
        showNotification(validation.error, 'error');
        return;
    }
    
    try {
        await createCampaign(title, description, goal, parseInt(duration));
        closeCreateCampaignModal();
        
        // Reload campaigns
        setTimeout(() => loadCampaigns(), 2000);
    } catch (error) {
        console.error('Error creating campaign:', error);
    }
}

/* ========================================
   Campaign Detail Modal
   ======================================== */
async function openCampaignDetail(campaignId) {
    if (!currentAccount) {
        showNotification('Please connect wallet to view details', 'warning');
        return;
    }
    
    try {
        showLoading('Loading campaign details...');
        
        const campaign = await getCampaign(campaignId);
        const contributorCount = await getContributionCount(campaignId);
        const userContribution = await getContributorAmount(campaignId, currentAccount);
        
        // Populate modal
        document.getElementById('detail-title').textContent = campaign.title;
        document.getElementById('detail-description').textContent = campaign.description;
        
        const status = getCampaignStatus(campaign);
        const statusBadge = document.getElementById('detail-status-badge');
        statusBadge.textContent = status.text;
        statusBadge.className = `badge ${status.class}`;
        
        document.getElementById('detail-raised').textContent = `${formatEther(campaign.raisedAmount)} ETH`;
        document.getElementById('detail-goal').textContent = `${formatEther(campaign.goalAmount)} ETH`;
        document.getElementById('detail-contributors').textContent = contributorCount;
        document.getElementById('detail-time').textContent = getTimeRemaining(campaign.deadline);
        document.getElementById('detail-deadline').textContent = formatDate(campaign.deadline);
        document.getElementById('detail-creator').textContent = shortenAddress(campaign.creator);
        document.getElementById('detail-creator').onclick = () => copyToClipboard(campaign.creator);
        
        const progress = calculateProgress(campaign.raisedAmount, campaign.goalAmount);
        document.getElementById('detail-progress-text').textContent = `${progress.toFixed(1)}%`;
        document.getElementById('detail-progress-fill').style.width = `${progress}%`;
        
        // Show user contribution if any
        if (userContribution.gt(0)) {
            document.getElementById('user-contribution-info').style.display = 'flex';
            document.getElementById('user-contribution-amount').textContent = 
                `${formatEther(userContribution)} ETH`;
        } else {
            document.getElementById('user-contribution-info').style.display = 'none';
        }
        
        // Setup action buttons
        setupActionButtons(campaign, userContribution);
        
        hideLoading();
        
        // Show modal
        const modal = document.getElementById('campaign-detail-modal');
        modal.classList.add('active');
        
        // Store current campaign ID for actions
        modal.dataset.campaignId = campaignId;
    } catch (error) {
        console.error('Error loading campaign detail:', error);
        hideLoading();
        showNotification('Failed to load campaign details', 'error');
    }
}

function setupActionButtons(campaign, userContribution) {
    const contributeSection = document.getElementById('contribute-section');
    const withdrawBtn = document.getElementById('withdraw-btn');
    const refundBtn = document.getElementById('refund-btn');
    
    // Hide all by default
    contributeSection.style.display = 'none';
    withdrawBtn.style.display = 'none';
    refundBtn.style.display = 'none';
    
    const isCreator = campaign.creator.toLowerCase() === currentAccount.toLowerCase();
    
    if (!campaign.hasEnded) {
        // Show contribute section for active campaigns
        contributeSection.style.display = 'block';
    } else if (campaign.isSuccessful && isCreator && !campaign.withdrawn) {
        // Show withdraw button for creator of successful campaign
        withdrawBtn.style.display = 'block';
    } else if (!campaign.isSuccessful && userContribution.gt(0)) {
        // Show refund button for contributors of failed campaigns
        refundBtn.style.display = 'block';
    }
}

function closeCampaignDetailModal() {
    const modal = document.getElementById('campaign-detail-modal');
    modal.classList.remove('active');
}

/* ========================================
   Campaign Actions
   ======================================== */
async function handleContribute() {
    const modal = document.getElementById('campaign-detail-modal');
    const campaignId = parseInt(modal.dataset.campaignId);
    const amount = document.getElementById('contribute-amount').value;
    
    if (!amount || parseFloat(amount) <= 0) {
        showNotification('Please enter a valid amount', 'error');
        return;
    }
    
    try {
        await contribute(campaignId, amount);
        
        // Clear input
        document.getElementById('contribute-amount').value = '';
        
        // Reload campaign details
        setTimeout(() => {
            closeCampaignDetailModal();
            loadCampaigns();
        }, 2000);
    } catch (error) {
        console.error('Error contributing:', error);
    }
}

async function handleWithdraw() {
    const modal = document.getElementById('campaign-detail-modal');
    const campaignId = parseInt(modal.dataset.campaignId);
    
    try {
        await withdrawFunds(campaignId);
        
        // Reload
        setTimeout(() => {
            closeCampaignDetailModal();
            loadCampaigns();
        }, 2000);
    } catch (error) {
        console.error('Error withdrawing:', error);
    }
}

async function handleRefund() {
    const modal = document.getElementById('campaign-detail-modal');
    const campaignId = parseInt(modal.dataset.campaignId);
    
    try {
        await getRefund(campaignId);
        
        // Reload
        setTimeout(() => {
            closeCampaignDetailModal();
            loadCampaigns();
        }, 2000);
    } catch (error) {
        console.error('Error getting refund:', error);
    }
}

/* ========================================
   Event Listeners Setup
   ======================================== */
function setupEventListeners() {
    // Wallet connection
    document.getElementById('connect-wallet-btn').addEventListener('click', connectWallet);
    document.getElementById('disconnect-btn').addEventListener('click', disconnectWallet);
    
    // Hero buttons
    document.getElementById('create-campaign-btn').addEventListener('click', openCreateCampaignModal);
    document.getElementById('browse-campaigns-btn').addEventListener('click', () => {
        document.querySelector('.campaigns-section').scrollIntoView({ behavior: 'smooth' });
    });
    
    // Create campaign form
    document.getElementById('create-campaign-form').addEventListener('submit', handleCreateCampaign);
    
    // Campaign action buttons
    document.getElementById('contribute-btn').addEventListener('click', handleContribute);
    document.getElementById('withdraw-btn').addEventListener('click', handleWithdraw);
    document.getElementById('refund-btn').addEventListener('click', handleRefund);
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            displayCampaigns(allCampaigns);
        });
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCreateCampaignModal();
            closeCampaignDetailModal();
        }
    });
}

function setupContractEventListeners() {
    // Listen for new campaigns
    onCampaignCreated((event) => {
        showNotification(`New campaign created: ${event.title}`, 'info');
        loadCampaigns();
    });
    
    // Listen for contributions
    onContributionReceived((event) => {
        showNotification('New contribution received!', 'success');
        loadCampaigns();
    });
    
    // Listen for withdrawals
    onFundsWithdrawn((event) => {
        showNotification('Funds withdrawn!', 'success');
        loadCampaigns();
    });
    
    // Listen for refunds
    onRefundIssued((event) => {
        showNotification('Refund issued!', 'info');
        loadCampaigns();
    });
}

/* ========================================
   Utility Functions
   ======================================== */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions globally accessible for onclick handlers
window.openCreateCampaignModal = openCreateCampaignModal;
window.closeCreateCampaignModal = closeCreateCampaignModal;
window.openCampaignDetail = openCampaignDetail;
window.closeCampaignDetailModal = closeCampaignDetailModal;
