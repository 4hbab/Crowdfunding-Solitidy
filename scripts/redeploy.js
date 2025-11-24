/**
 * SIMPLIFIED DEPLOYMENT SCRIPT FOR CROWDFUNDING CONTRACT
 * Compatible with ethers v5 and Hardhat
 * 
 * USAGE:
 * npx hardhat run scripts/redeploy.js --network localhost
 */

import hre from "hardhat";

async function main() {
    console.log("\n🚀 Starting CrowdFunding deployment...\n");
    
    const [deployer] = await hre.ethers.getSigners();
    console.log("📝 Deploying with account:", deployer.address);
    
    const balance = await deployer.getBalance();
    console.log("💰 Account balance:", hre.ethers.utils.formatEther(balance), "ETH\n");
    
    console.log("📦 Deploying CrowdFunding contract...");
    const CrowdFunding = await hre.ethers.getContractFactory("CrowdFunding");
    const crowdFunding = await CrowdFunding.deploy();
    
    await crowdFunding.deployed();
    
    console.log("✅ CrowdFunding deployed to:", crowdFunding.address);
    console.log("\n📌 IMPORTANT: Update frontend/config.js with this address!\n");
    console.log("Copy this line into your config.js:");
    console.log(`CONTRACT_ADDRESS: '${crowdFunding.address}',\n`);
    
    return crowdFunding.address;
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

