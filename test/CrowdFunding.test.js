import { expect } from "chai";
import hre from "hardhat";
const { ethers } = hre;

/**
 * COMPREHENSIVE TEST SUITE FOR CROWDFUNDING CONTRACT
 * 
 * This test file demonstrates:
 * 1. How to write Hardhat tests
 * 2. How to test smart contracts thoroughly
 * 3. How to simulate time passing
 * 4. How to test for expected failures
 * 5. How to check events
 * 6. How to track ETH balances
 */

describe("CrowdFunding Contract", function () {
    // Contract instance and test accounts
    let crowdFunding;
    let owner, creator, backer1, backer2, backer3;
    
    // Common test values
    const GOAL_AMOUNT = ethers.parseEther("5.0");  // 5 ETH goal
    const DURATION_DAYS = 30;
    const CAMPAIGN_TITLE = "Test Campaign";
    const CAMPAIGN_DESCRIPTION = "This is a test campaign for our DApp";
    
    /**
     * beforeEach runs before EVERY test
     * This ensures each test starts with a fresh contract
     */
    beforeEach(async function () {
        // Get signers (test accounts provided by Hardhat)
        [owner, creator, backer1, backer2, backer3] = await ethers.getSigners();
        
        // Deploy the contract
        const CrowdFunding = await ethers.getContractFactory("CrowdFunding");
        crowdFunding = await CrowdFunding.deploy();
        
        console.log("      [Setup] Contract deployed, fresh state for test");
    });
    
    // ============================================
    // CAMPAIGN CREATION TESTS
    // ============================================
    
    describe("Campaign Creation", function () {
        
        it("Should create a campaign with correct parameters", async function () {
            // Create campaign
            await crowdFunding.connect(creator).createCampaign(
                CAMPAIGN_TITLE,
                CAMPAIGN_DESCRIPTION,
                GOAL_AMOUNT,
                DURATION_DAYS
            );
            
            // Retrieve campaign
            const campaign = await crowdFunding.getCampaign(0);
            
            // Assert all fields are correct
            expect(campaign.id).to.equal(0);
            expect(campaign.creator).to.equal(creator.address);
            expect(campaign.title).to.equal(CAMPAIGN_TITLE);
            expect(campaign.description).to.equal(CAMPAIGN_DESCRIPTION);
            expect(campaign.goalAmount).to.equal(GOAL_AMOUNT);
            expect(campaign.raisedAmount).to.equal(0);
            expect(campaign.withdrawn).to.equal(false);
            expect(campaign.active).to.equal(true);
            
            console.log("      ✓ Campaign created with ID:", campaign.id);
        });
        
        it("Should increment campaign count", async function () {
            expect(await crowdFunding.campaignCount()).to.equal(0);
            
            await crowdFunding.connect(creator).createCampaign(
                CAMPAIGN_TITLE, CAMPAIGN_DESCRIPTION, GOAL_AMOUNT, DURATION_DAYS
            );
            expect(await crowdFunding.campaignCount()).to.equal(1);
            
            await crowdFunding.connect(creator).createCampaign(
                "Second Campaign", CAMPAIGN_DESCRIPTION, GOAL_AMOUNT, DURATION_DAYS
            );
            expect(await crowdFunding.campaignCount()).to.equal(2);
        });
        
        it("Should reject campaign with zero goal", async function () {
            await expect(
                crowdFunding.connect(creator).createCampaign(
                    CAMPAIGN_TITLE, CAMPAIGN_DESCRIPTION, 0, DURATION_DAYS
                )
            ).to.be.revertedWith("Goal amount must be greater than 0");
        });
        
        it("Should reject campaign with zero duration", async function () {
            await expect(
                crowdFunding.connect(creator).createCampaign(
                    CAMPAIGN_TITLE, CAMPAIGN_DESCRIPTION, GOAL_AMOUNT, 0
                )
            ).to.be.revertedWith("Duration must be greater than 0");
        });
        
        it("Should reject campaign with empty title", async function () {
            await expect(
                crowdFunding.connect(creator).createCampaign(
                    "", CAMPAIGN_DESCRIPTION, GOAL_AMOUNT, DURATION_DAYS
                )
            ).to.be.revertedWith("Title cannot be empty");
        });
        
        it("Should reject campaign with empty description", async function () {
            await expect(
                crowdFunding.connect(creator).createCampaign(
                    CAMPAIGN_TITLE, "", GOAL_AMOUNT, DURATION_DAYS
                )
            ).to.be.revertedWith("Description cannot be empty");
        });
    });
    
    // ============================================
    // CONTRIBUTION TESTS
    // ============================================
    
    describe("Contributions", function () {
        
        beforeEach(async function () {
            // Create a campaign before each contribution test
            await crowdFunding.connect(creator).createCampaign(
                CAMPAIGN_TITLE, CAMPAIGN_DESCRIPTION, GOAL_AMOUNT, DURATION_DAYS
            );
        });
        
        it("Should accept valid contribution", async function () {
            const contributionAmount = ethers.parseEther("1.0");
            
            await crowdFunding.connect(backer1).contribute(0, {
                value: contributionAmount
            });
            
            const campaign = await crowdFunding.getCampaign(0);
            expect(campaign.raisedAmount).to.equal(contributionAmount);
            
            const contributorAmount = await crowdFunding.getContributorAmount(0, backer1.address);
            expect(contributorAmount).to.equal(contributionAmount);
        });
        
        it("Should reject zero contribution", async function () {
            await expect(
                crowdFunding.connect(backer1).contribute(0, {
                    value: 0
                })
            ).to.be.revertedWith("Contribution must be greater than 0");
        });
    });
});

/**
 * TO RUN THESE TESTS:
 * 
 * 1. Compile contract:
 *    npx hardhat compile
 * 
 * 2. Run all tests:
 *    npx hardhat test
 */
