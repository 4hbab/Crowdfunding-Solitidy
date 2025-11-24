import hre from "hardhat";

/**
 * DEPLOYMENT SCRIPT FOR CROWDFUNDING CONTRACT
 * 
 * USAGE:
 * - Local deployment:   npx hardhat run scripts/deploy.js
 * - Sepolia deployment: npx hardhat run scripts/deploy.js --network sepolia
 */

async function main() {
    console.log("\n🚀 Starting CrowdFunding deployment...\n");
    
    const [deployer] = await hre.ethers.getSigners();
    console.log("📝 Deploying with account:", deployer.address);
    
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");
    
    console.log("📦 Deploying CrowdFunding contract...");
    const CrowdFunding = await hre.ethers.getContractFactory("CrowdFunding");
    const crowdFunding = await CrowdFunding.deploy();
    
    await crowdFunding.waitForDeployment();
    const address = await crowdFunding.getAddress();
    
    console.log("✅ CrowdFunding deployed to:", address);
    console.log("\n📌 Save this address for your frontend!\n");
    
    return address;
}

main()
    .then((address) => {
        console.log("✨ Deployment complete!");
        process.exit(0);
    })
    .catch((error) => {
        console.error("\n❌ Deployment failed:", error);
        process.exit(1);
    });
