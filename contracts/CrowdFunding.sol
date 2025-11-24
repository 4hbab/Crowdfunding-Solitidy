// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CrowdFunding
 * @author Your Name
 * @notice A decentralized crowdfunding platform where creators can launch campaigns
 * and backers can contribute ETH. If the funding goal is met by the deadline,
 * creators can withdraw funds. Otherwise, backers can get refunds.
 *
 * LEARNING NOTE: This contract demonstrates:
 * - Structs for organizing data
 * - Mappings for storing relationships
 * - Modifiers for access control
 - Events for logging blockchain activity
 * - Payable functions for receiving ETH
 * - Security patterns (Checks-Effects-Interactions)
 */

contract CrowdFunding {
    
    // ============================================
    // STATE VARIABLES
    // ============================================
    
    /**
     * @notice Counter to track the total number of campaigns created
     * @dev This also serves as the ID for the next campaign (starts at 0)
     *
     * LEARNING: State variables are stored on the blockchain permanently.
     * Every time someone creates a campaign, this increases by 1.
     */
    uint256 public campaignCount;
    
    /**
     * @notice Struct to store all information about a campaign
     * @dev A struct is like a custom data type that groups related data together
     *
     * LEARNING: Think of a struct like a template or blueprint.
     * Each campaign created will have ALL these fields filled out.
     */
    struct Campaign {
        uint256 id;              // Unique identifier for this campaign
        address creator;         // Ethereum address of the person who created it
        string title;            // Campaign name (e.g., "Build a Mobile App")
        string description;      // Detailed explanation of the project
        uint256 goalAmount;      // How much ETH they want to raise (in wei)
        uint256 deadline;        // Unix timestamp - when the campaign ends
        uint256 raisedAmount;    // How much has been contributed so far (in wei)
        bool withdrawn;          // Has the creator already withdrawn the funds?
        bool active;             // Is the campaign still accepting contributions?
    }
    
    /**
     * @notice Struct to track individual contributions
     * @dev Each time someone contributes, we create one of these
     *
     * LEARNING: We need to track contributions separately so we can
     * issue refunds if the campaign fails.
     */
    struct Contribution {
        address contributor;     // Who made the contribution
        uint256 amount;          // How much they contributed (in wei)
        bool refunded;           // Have they been refunded yet?
    }
    
    /**
     * @notice Mapping to store all campaigns by their ID
     * @dev Mapping is like a dictionary or hash map: key => value
     *
     * LEARNING: mapping(uint256 => Campaign) means:
     * - key is a uint256 (the campaign ID)
     * - value is a Campaign struct
     * - You can look up any campaign by its ID instantly
     *
     * Example: campaigns[0] gives you the first campaign
     */
    mapping(uint256 => Campaign) public campaigns;
    
    /**
     * @notice Nested mapping to store contributions for each campaign
     * @dev First key is campaign ID, second key is contribution index
     *
     * LEARNING: This is a 2D mapping structure:
     * contributions[campaignId][contributionIndex] = Contribution
     *
     * Example: contributions[0][5] = the 6th contribution to campaign 0
     */
    mapping(uint256 => mapping(uint256 => Contribution)) public contributions;
    
    /**
     * @notice Tracks how many contributions each campaign has received
     * @dev We need this because mappings don't have a .length property
     *
     * LEARNING: contributionCounts[campaignId] tells us how many people
     * have contributed to that campaign.
     */
    mapping(uint256 => uint256) public contributionCounts;
    
    /**
     * @notice Tracks total amount contributed by each address to each campaign
     * @dev Used to quickly check how much a specific person contributed
     *
     * LEARNING: contributorAmounts[campaignId][contributorAddress] = total amount
     * This makes it easy to show "You've contributed 0.5 ETH to this campaign"
     */
    mapping(uint256 => mapping(address => uint256)) public contributorAmounts;
    
    // ============================================
    // EVENTS
    // ============================================
    
    /**
     * @notice Emitted when a new campaign is created
     * @dev Events are like blockchain "logs" that frontends can listen to
     *
     * LEARNING: Events are CRITICAL for web apps because:
     * 1. They're cheaper than storing data in state variables
     * 2. Frontends can "listen" to them in real-time
     * 3. They provide a history of what happened
     *
     * The 'indexed' keyword makes the parameter searchable.
     * You can have up to 3 indexed parameters per event.
     */
    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed creator,
        string title,
        uint256 goalAmount,
        uint256 deadline
    );
    
    /**
     * @notice Emitted when someone contributes to a campaign
     *
     * LEARNING: By listening to this event, your frontend can update
     * the funding progress bar in real-time without refreshing!
     */
    event ContributionReceived(
        uint256 indexed campaignId,
        address indexed contributor,
        uint256 amount,
        uint256 newTotalRaised
    );
    
    /**
     * @notice Emitted when a creator withdraws funds from a successful campaign
     *
     * LEARNING: This creates an immutable record that funds were withdrawn,
     * providing transparency and trust.
     */
    event FundsWithdrawn(
        uint256 indexed campaignId,
        address indexed creator,
        uint256 amount
    );
    
    /**
     * @notice Emitted when a contributor gets a refund from a failed campaign
     *
     * LEARNING: Keeps track of who got refunded and how much.
     * Important for transparency and debugging.
     */
    event RefundIssued(
        uint256 indexed campaignId,
        address indexed contributor,
        uint256 amount
    );
    
    // ============================================
    // MODIFIERS
    // ============================================
    
    /**
     * @notice Ensures the campaign exists
     * @param _campaignId The ID of the campaign to check
     * @dev Reverts transaction if campaign ID is invalid
     *
     * LEARNING: Modifiers are reusable checks that you can add to functions.
     * The underscore (_) is where the actual function code runs.
     * Think of it like a guard at the door checking tickets before entry.
     */
    modifier campaignExists(uint256 _campaignId) {
        require(_campaignId < campaignCount, "Campaign does not exist");
        _;  // This is where the function's code will execute
    }
    
    /**
     * @notice Ensures the campaign is still active (before deadline)
     * @param _campaignId The ID of the campaign to check
     *
     * LEARNING: block.timestamp is a global variable provided by Ethereum.
     * It's the current Unix timestamp when this block was mined.
     */
    modifier campaignActive(uint256 _campaignId) {
        Campaign storage campaign = campaigns[_campaignId];
        require(campaign.active, "Campaign is not active");
        require(block.timestamp < campaign.deadline, "Campaign has ended");
        _;
    }
    
    /**
     * @notice Ensures the campaign has ended (past deadline)
     * @param _campaignId The ID of the campaign to check
     *
     * LEARNING: This is the opposite of campaignActive.
     * Used for withdrawal and refund functions.
     */
    modifier campaignEnded(uint256 _campaignId) {
        Campaign storage campaign = campaigns[_campaignId];
        require(block.timestamp >= campaign.deadline, "Campaign is still active");
        _;
    }
    
    /**
     * @notice Ensures only the campaign creator can call this function
     * @param _campaignId The ID of the campaign to check
     *
     * LEARNING: msg.sender is another global variable.
     * It's the Ethereum address that called this function.
     * This is how we implement "access control" in smart contracts.
     */
    modifier onlyCreator(uint256 _campaignId) {
        require(
            msg.sender == campaigns[_campaignId].creator,
            "Only campaign creator can call this"
        );
        _;
    }
    
    // ============================================
    // MAIN FUNCTIONS
    // ============================================
    
    /**
     * @notice Creates a new crowdfunding campaign
     * @param _title The title of the campaign
     * @param _description Detailed description of what you're funding
     * @param _goalAmount The funding goal in wei (1 ETH = 10^18 wei)
     * @param _durationInDays How many days the campaign should run
     * @return campaignId The ID of the newly created campaign
     *
     * LEARNING: This function demonstrates:
     * 1. Input validation (require statements)
     * 2. Creating a struct
     * 3. Storing data in a mapping
     * 4. Emitting an event
     * 5. Returning a value
     */
    function createCampaign(
        string memory _title,
        string memory _description,
        uint256 _goalAmount,
        uint256 _durationInDays
    ) public returns (uint256) {
        // === CHECKS ===
        // Validate inputs before doing anything
        require(_goalAmount > 0, "Goal amount must be greater than 0");
        require(_durationInDays > 0, "Duration must be greater than 0");
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_description).length > 0, "Description cannot be empty");
        
        // === EFFECTS ===
        // Calculate deadline: current time + duration in seconds
        // 1 day = 24 * 60 * 60 = 86400 seconds
        uint256 deadline = block.timestamp + (_durationInDays * 1 days);
        
        // Get the ID for this campaign (current count, before we increment)
        uint256 campaignId = campaignCount;
        
        // Create the campaign struct and store it in the mapping
        campaigns[campaignId] = Campaign({
            id: campaignId,
            creator: msg.sender,  // The person calling this function
            title: _title,
            description: _description,
            goalAmount: _goalAmount,
            deadline: deadline,
            raisedAmount: 0,      // No contributions yet
            withdrawn: false,     // Creator hasn't withdrawn yet
            active: true          // Campaign is active from the start
        });
        
        // Increment the counter for the next campaign
        campaignCount++;
        
        // === INTERACTIONS ===
        // Emit event to notify listeners (your frontend!)
        emit CampaignCreated(
            campaignId,
            msg.sender,
            _title,
            _goalAmount,
            deadline
        );
        
        // Return the campaign ID so the caller knows which campaign was created
        return campaignId;
    }
    
    /**
     * @notice Contribute ETH to a campaign
     * @param _campaignId The ID of the campaign to contribute to
     * @dev This is a PAYABLE function - it can receive ETH
     *
     * LEARNING: The 'payable' keyword means this function can receive ETH.
     * msg.value is a global variable containing how much ETH was sent.
     * This ETH is automatically stored in the contract's balance.
     */
    function contribute(uint256 _campaignId)
        public
        payable
        campaignExists(_campaignId)
        campaignActive(_campaignId)
    {
        // === CHECKS ===
        require(msg.value > 0, "Contribution must be greater than 0");
        
        // === EFFECTS ===
        // Get reference to the campaign (storage = direct access to blockchain)
        Campaign storage campaign = campaigns[_campaignId];
        
        // Update campaign's raised amount
        campaign.raisedAmount += msg.value;
        
        // Record this contribution
        uint256 contributionIndex = contributionCounts[_campaignId];
        contributions[_campaignId][contributionIndex] = Contribution({
            contributor: msg.sender,
            amount: msg.value,
            refunded: false
        });
        
        // Update counters and tracking
        contributionCounts[_campaignId]++;
        contributorAmounts[_campaignId][msg.sender] += msg.value;
        
        // === INTERACTIONS ===
        // Emit event
        emit ContributionReceived(
            _campaignId,
            msg.sender,
            msg.value,
            campaign.raisedAmount
        );
        
        /**
         * SECURITY NOTE: We follow the Checks-Effects-Interactions pattern:
         * 1. CHECKS: Validate inputs and conditions
         * 2. EFFECTS: Update state variables
         * 3. INTERACTIONS: Call external contracts or send ETH
         *
         * This prevents reentrancy attacks!
         */
    }
    
    /**
     * @notice Allows campaign creator to withdraw funds if goal was reached
     * @param _campaignId The ID of the campaign to withdraw from
     *
     * LEARNING: This function demonstrates:
     * 1. Complex authorization (only creator, only if successful)
     * 2. State management (preventing double withdrawal)
     * 3. Sending ETH from contract to user
     * 4. Security best practices
     */
    function withdrawFunds(uint256 _campaignId)
        public
        campaignExists(_campaignId)
        campaignEnded(_campaignId)
        onlyCreator(_campaignId)
    {
        Campaign storage campaign = campaigns[_campaignId];
        
        // === CHECKS ===
        require(
            campaign.raisedAmount >= campaign.goalAmount,
            "Funding goal was not reached"
        );
        require(!campaign.withdrawn, "Funds already withdrawn");
        require(campaign.raisedAmount > 0, "No funds to withdraw");
        
        // === EFFECTS ===
        // Mark as withdrawn BEFORE sending money (prevents reentrancy)
        campaign.withdrawn = true;
        campaign.active = false;
        
        // Store amount in local variable
        uint256 amount = campaign.raisedAmount;
        
        // === INTERACTIONS ===
        // Send ETH to the creator
        // Using call instead of transfer for better gas compatibility
        (bool success, ) = payable(campaign.creator).call{value: amount}("");
        require(success, "Transfer failed");
        
        // Emit event
        emit FundsWithdrawn(_campaignId, campaign.creator, amount);
        
        /**
         * SECURITY NOTE: We update campaign.withdrawn to true BEFORE sending funds.
         * This prevents reentrancy attacks where someone calls this function
         * again before it finishes, potentially draining the contract.
         */
    }
    
    /**
     * @notice Allows contributors to get refunds if funding goal was not reached
     * @param _campaignId The ID of the campaign to get refund from
     *
     * LEARNING: This function demonstrates:
     * 1. How to find a contributor's total contribution
     * 2. How to prevent double refunds
     * 3. How to return ETH to users
     * 4. Updating multiple state variables correctly
     */
    function getRefund(uint256 _campaignId)
        public
        campaignExists(_campaignId)
        campaignEnded(_campaignId)
    {
        Campaign storage campaign = campaigns[_campaignId];
        
        // === CHECKS ===
        require(
            campaign.raisedAmount < campaign.goalAmount,
            "Campaign was successful, no refunds"
        );
        
        // Get contributor's total contribution
        uint256 contributedAmount = contributorAmounts[_campaignId][msg.sender];
        require(contributedAmount > 0, "You have not contributed to this campaign");
        
        // === EFFECTS ===
        // Set contributed amount to 0 BEFORE sending (prevents reentrancy)
        contributorAmounts[_campaignId][msg.sender] = 0;
        
        // Mark campaign as inactive
        campaign.active = false;
        
        // Update all contributions from this contributor as refunded
        // This is a loop - we go through all contributions and mark the ones
        // from msg.sender as refunded
        uint256 totalContributions = contributionCounts[_campaignId];
        for (uint256 i = 0; i < totalContributions; i++) {
            Contribution storage contribution = contributions[_campaignId][i];
            if (contribution.contributor == msg.sender && !contribution.refunded) {
                contribution.refunded = true;
            }
        }
        
        // === INTERACTIONS ===
        // Send refund to contributor
        (bool success, ) = payable(msg.sender).call{value: contributedAmount}("");
        require(success, "Refund transfer failed");
        
        // Emit event
        emit RefundIssued(_campaignId, msg.sender, contributedAmount);
        
        /**
         * GAS OPTIMIZATION NOTE: Looping through contributions can be expensive
         * if there are many contributions. In a production system, you might
         * use a different data structure or limit contributions per address.
         */
    }
    
    // ============================================
    // VIEW FUNCTIONS (Don't modify state, free to call)
    // ============================================
    
    /**
     * @notice Get detailed information about a campaign
     * @param _campaignId The ID of the campaign
     * @return id Campaign ID
     * @return creator Address of campaign creator
     * @return title Campaign title
     * @return description Campaign description
     * @return goalAmount Funding goal in wei
     * @return deadline Campaign deadline timestamp
     * @return raisedAmount Total amount raised
     * @return withdrawn Whether funds have been withdrawn
     * @return active Whether campaign is active
     * @return isSuccessful Whether goal was reached
     * @return hasEnded Whether deadline has passed
     */
    function getCampaign(uint256 _campaignId)
        public
        view
        campaignExists(_campaignId)
        returns (
            uint256 id,
            address creator,
            string memory title,
            string memory description,
            uint256 goalAmount,
            uint256 deadline,
            uint256 raisedAmount,
            bool withdrawn,
            bool active,
            bool isSuccessful,
            bool hasEnded
        )
    {
        Campaign storage campaign = campaigns[_campaignId];
        
        return (
            campaign.id,
            campaign.creator,
            campaign.title,
            campaign.description,
            campaign.goalAmount,
            campaign.deadline,
            campaign.raisedAmount,
            campaign.withdrawn,
            campaign.active,
            campaign.raisedAmount >= campaign.goalAmount,  // isSuccessful
            block.timestamp >= campaign.deadline           // hasEnded
        );
    }
    
    /**
     * @notice Get all campaigns (for browse/explore page)
     * @return Array of all campaign IDs
     *
     * LEARNING: Returning arrays from smart contracts can be gas-intensive
     * for large datasets. This is OK for now, but production apps might
     * use The Graph or other indexing solutions.
     */
    function getAllCampaigns() public view returns (uint256[] memory) {
        uint256[] memory allCampaignIds = new uint256[](campaignCount);
        
        for (uint256 i = 0; i < campaignCount; i++) {
            allCampaignIds[i] = i;
        }
        
        return allCampaignIds;
    }
    
    /**
     * @notice Get number of contributions to a campaign
     * @param _campaignId The ID of the campaign
     * @return Number of contributions
     */
    function getContributionCount(uint256 _campaignId)
        public
        view
        campaignExists(_campaignId)
        returns (uint256)
    {
        return contributionCounts[_campaignId];
    }
    
    /**
     * @notice Get a specific contribution
     * @param _campaignId The campaign ID
     * @param _contributionIndex The index of the contribution
     * @return contributor The address of the contributor
     * @return amount The amount contributed
     * @return refunded Whether it has been refunded
     */
    function getContribution(uint256 _campaignId, uint256 _contributionIndex)
        public
        view
        campaignExists(_campaignId)
        returns (address contributor, uint256 amount, bool refunded)
    {
        require(
            _contributionIndex < contributionCounts[_campaignId],
            "Contribution does not exist"
        );
        
        Contribution storage contribution = contributions[_campaignId][_contributionIndex];
        return (contribution.contributor, contribution.amount, contribution.refunded);
    }
    
    /**
     * @notice Get total amount contributed by a specific address to a campaign
     * @param _campaignId The campaign ID
     * @param _contributor The contributor's address
     * @return The total amount contributed
     */
    function getContributorAmount(uint256 _campaignId, address _contributor)
        public
        view
        campaignExists(_campaignId)
        returns (uint256)
    {
        return contributorAmounts[_campaignId][_contributor];
    }
    
    /**
     * @notice Check if a campaign met its funding goal
     * @param _campaignId The campaign ID
     * @return true if goal was reached, false otherwise
     */
    function isCampaignSuccessful(uint256 _campaignId)
        public
        view
        campaignExists(_campaignId)
        returns (bool)
    {
        Campaign storage campaign = campaigns[_campaignId];
        return campaign.raisedAmount >= campaign.goalAmount;
    }
    
    /**
     * @notice Get the contract's total ETH balance
     * @return Balance in wei
     *
     * LEARNING: address(this) refers to this contract's address.
     * .balance gives you the ETH balance of any address.
     */
    function getContractBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
