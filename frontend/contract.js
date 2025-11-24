// Smart contract interaction layer
// This file handles all blockchain interactions with the CrowdFunding contract

let contract = null;
let signer = null;

/**
 * Initialize contract instance
 * @param {ethers.providers.Web3Provider} provider - Ethers provider
 */
async function initContract(provider) {
    try {
        signer = provider.getSigner();
        contract = new ethers.Contract(
            CONFIG.CONTRACT_ADDRESS,
            CONFIG.CONTRACT_ABI,
            signer
        );
        console.log('Contract initialized:', CONFIG.CONTRACT_ADDRESS);
        return contract;
    } catch (error) {
        console.error('Error initializing contract:', error);
        throw error;
    }
}

/**
 * Get total number of campaigns
 * @returns {Promise<number>} Campaign count
 */
async function getCampaignCount() {
    try {
        const count = await contract.campaignCount();
        return count.toNumber();
    } catch (error) {
        console.error('Error getting campaign count:', error);
        throw error;
    }
}

/**
 * Get all campaign IDs
 * @returns {Promise<Array>} Array of campaign IDs
 */
async function getAllCampaignIds() {
    try {
        const ids = await contract.getAllCampaigns();
        return ids.map(id => id.toNumber());
    } catch (error) {
        console.error('Error getting all campaigns:', error);
        throw error;
    }
}

/**
 * Get campaign details by ID
 * @param {number} campaignId - Campaign ID
 * @returns {Promise<Object>} Campaign object
 */
async function getCampaign(campaignId) {
    try {
        const data = await contract.getCampaign(campaignId);
        
        // Use array indices to be safe, as named properties might fail depending on ethers version/ABI
        return {
            id: data[0].toNumber(),
            creator: data[1],
            title: data[2],
            description: data[3],
            goalAmount: data[4],
            deadline: data[5].toNumber(),
            raisedAmount: data[6],
            withdrawn: data[7],
            active: data[8],
            isSuccessful: data[9],
            hasEnded: data[10]
        };
    } catch (error) {
        console.error('Error getting campaign:', error);
        throw error;
    }
}

/**
 * Get all campaigns with details
 * @returns {Promise<Array>} Array of campaign objects
 */
async function getAllCampaigns() {
    try {
        const ids = await getAllCampaignIds();
        const campaigns = await Promise.all(
            ids.map(id => getCampaign(id))
        );
        return campaigns;
    } catch (error) {
        console.error('Error getting all campaigns:', error);
        throw error;
    }
}

/**
 * Create a new campaign
 * @param {string} title - Campaign title
 * @param {string} description - Campaign description
 * @param {string} goalAmount - Goal amount in ETH
 * @param {number} durationInDays - Duration in days
 * @returns {Promise<Object>} Transaction receipt
 */
async function createCampaign(title, description, goalAmount, durationInDays) {
    try {
        showLoading('Creating campaign...');
        
        const goalInWei = parseEther(goalAmount);
        
        const tx = await contract.createCampaign(
            title,
            description,
            goalInWei,
            durationInDays
        );
        
        showLoading('Waiting for confirmation...');
        const receipt = await tx.wait();
        
        hideLoading();
        showNotification('Campaign created successfully!', 'success');
        
        return receipt;
    } catch (error) {
        handleTransactionError(error);
        throw error;
    }
}

/**
 * Contribute to a campaign
 * @param {number} campaignId - Campaign ID
 * @param {string} amount - Amount in ETH to contribute
 * @returns {Promise<Object>} Transaction receipt
 */
async function contribute(campaignId, amount) {
    try {
        showLoading('Processing contribution...');
        
        const amountInWei = parseEther(amount);
        
        const tx = await contract.contribute(campaignId, {
            value: amountInWei
        });
        
        showLoading('Waiting for confirmation...');
        const receipt = await tx.wait();
        
        hideLoading();
        showNotification('Contribution successful!', 'success');
        
        return receipt;
    } catch (error) {
        handleTransactionError(error);
        throw error;
    }
}

/**
 * Withdraw funds from a successful campaign (creator only)
 * @param {number} campaignId - Campaign ID
 * @returns {Promise<Object>} Transaction receipt
 */
async function withdrawFunds(campaignId) {
    try {
        showLoading('Withdrawing funds...');
        
        const tx = await contract.withdrawFunds(campaignId);
        
        showLoading('Waiting for confirmation...');
        const receipt = await tx.wait();
        
        hideLoading();
        showNotification('Funds withdrawn successfully!', 'success');
        
        return receipt;
    } catch (error) {
        handleTransactionError(error);
        throw error;
    }
}

/**
 * Get refund from a failed campaign
 * @param {number} campaignId - Campaign ID
 * @returns {Promise<Object>} Transaction receipt
 */
async function getRefund(campaignId) {
    try {
        showLoading('Processing refund...');
        
        const tx = await contract.getRefund(campaignId);
        
        showLoading('Waiting for confirmation...');
        const receipt = await tx.wait();
        
        hideLoading();
        showNotification('Refund processed successfully!', 'success');
        
        return receipt;
    } catch (error) {
        handleTransactionError(error);
        throw error;
    }
}

/**
 * Get contribution count for a campaign
 * @param {number} campaignId - Campaign ID
 * @returns {Promise<number>} Number of contributions
 */
async function getContributionCount(campaignId) {
    try {
        const count = await contract.getContributionCount(campaignId);
        return count.toNumber();
    } catch (error) {
        console.error('Error getting contribution count:', error);
        throw error;
    }
}

/**
 * Get contributor amount for a specific address
 * @param {number} campaignId - Campaign ID
 * @param {string} address - Contributor address
 * @returns {Promise<BigNumber>} Amount contributed in Wei
 */
async function getContributorAmount(campaignId, address) {
    try {
        const amount = await contract.getContributorAmount(campaignId, address);
        return amount;
    } catch (error) {
        console.error('Error getting contributor amount:', error);
        throw error;
    }
}

/**
 * Check if campaign is successful
 * @param {number} campaignId - Campaign ID
 * @returns {Promise<boolean>} True if successful
 */
async function isCampaignSuccessful(campaignId) {
    try {
        return await contract.isCampaignSuccessful(campaignId);
    } catch (error) {
        console.error('Error checking campaign success:', error);
        throw error;
    }
}

/**
 * Listen to campaign creation events
 * @param {Function} callback - Callback function to handle event
 */
function onCampaignCreated(callback) {
    if (!contract) return;
    
    contract.on('CampaignCreated', (campaignId, creator, title, goalAmount, deadline) => {
        callback({
            campaignId: campaignId.toNumber(),
            creator,
            title,
            goalAmount,
            deadline: deadline.toNumber()
        });
    });
}

/**
 * Listen to contribution events
 * @param {Function} callback - Callback function to handle event
 */
function onContributionReceived(callback) {
    if (!contract) return;
    
    contract.on('ContributionReceived', (campaignId, contributor, amount, newTotalRaised) => {
        callback({
            campaignId: campaignId.toNumber(),
            contributor,
            amount,
            newTotalRaised
        });
    });
}

/**
 * Listen to withdrawal events
 * @param {Function} callback - Callback function to handle event
 */
function onFundsWithdrawn(callback) {
    if (!contract) return;
    
    contract.on('FundsWithdrawn', (campaignId, creator, amount) => {
        callback({
            campaignId: campaignId.toNumber(),
            creator,
            amount
        });
    });
}

/**
 * Listen to refund events
 * @param {Function} callback - Callback function to handle event
 */
function onRefundIssued(callback) {
    if (!contract) return;
    
    contract.on('RefundIssued', (campaignId, contributor, amount) => {
        callback({
            campaignId: campaignId.toNumber(),
            contributor,
            amount
        });
    });
}

/**
 * Remove all event listeners
 */
function removeAllListeners() {
    if (contract) {
        contract.removeAllListeners();
    }
}
