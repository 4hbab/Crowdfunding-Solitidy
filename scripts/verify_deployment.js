/**
 * Verification script to test contract deployment and basic functions
 */

import hre from "hardhat";

async function main() {
    console.log("\n🔍 Verifying CrowdFunding Contract...\n");
    
    const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
    
    try {
        // Get contract instance
        const CrowdFunding = await hre.ethers.getContractFactory("CrowdFunding");
        const contract = CrowdFunding.attach(contractAddress);
        
        console.log("📍 Contract Address:", contractAddress);
        
        // Test 1: Check if getAllCampaigns works (this was failing before)
        console.log("\n✅ Test 1: Calling getAllCampaigns()...");
        const campaigns = await contract.getAllCampaigns();
        console.log("   Result: Success! Function is callable.");
        console.log("   Campaign count:", campaigns.length);
        
        // Test 2: Check campaign count
        console.log("\n✅ Test 2: Calling campaignCount()...");
        const count = await contract.campaignCount();
        console.log("   Result: Success! Campaign count =", count.toString());
        
        // Test 3: Check contract balance
        console.log("\n✅ Test 3: Getting contract balance...");
        const balance = await contract.getContractBalance();
        console.log("   Result: Success! Contract balance =", hre.ethers.utils.formatEther(balance), "ETH");
        
        console.log("\n🎉 All verification tests passed!");
        console.log("\n📝 Summary:");
        console.log("   - Contract is deployed and accessible");
        console.log("   - getAllCampaigns() works (was failing before)");
        console.log("   - Contract is ready to use");
        console.log("\n✨ You can now use the frontend to interact with the contract!");
        
    } catch (error) {
        console.error("\n❌ Verification failed:", error.message);
        throw error;
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
