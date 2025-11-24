import hre from "hardhat";

async function main() {
  console.log("🔍 Starting verification...");

  // 1. Get the contract
  // We need the address. We'll try to read it from the config or just use the one we know.
  // For now, let's assume the one in config.js is correct: 0x5FbDB2315678afecb367f032d93F642f64180aa3
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  
  // Check if code exists at address
  const code = await hre.ethers.provider.getCode(contractAddress);
  if (code === "0x") {
    console.error("❌ No code found at contract address! You probably restarted the node.");
    console.error("👉 Please run: npx hardhat run scripts/deploy.js --network localhost");
    return;
  }
  console.log("✅ Contract code found at address");

  const CrowdFunding = await hre.ethers.getContractFactory("CrowdFunding");
  const contract = CrowdFunding.attach(contractAddress);

  console.log(`Checking contract at ${contractAddress}...`);

  // 2. Check campaign count
  try {
    const count = await contract.campaignCount();
    console.log(`✅ Campaign Count: ${count.toString()}`);
  } catch (e) {
    console.error("❌ Failed to get campaign count.");
    console.error(e);
    return;
  }

  // 3. Create a campaign if none exist
  // We need a signer
  const [signer] = await hre.ethers.getSigners();
  console.log(`Using signer: ${signer.address}`);

  console.log("Creating a test campaign...");
  try {
    const tx = await contract.connect(signer).createCampaign(
      "Verification Campaign",
      "This is a test",
      hre.ethers.utils.parseEther("1.0"),
      30
    );
    await tx.wait();
    console.log("✅ Campaign created successfully");
  } catch (e) {
    console.error("❌ Failed to create campaign");
    console.error(e);
    return;
  }

  // 4. Fetch all campaigns
  console.log("Fetching all campaigns...");
  try {
    const ids = await contract.getAllCampaigns();
    console.log(`✅ IDs found: ${ids.map(id => id.toString()).join(", ")}`);

    for (const id of ids) {
      const data = await contract.getCampaign(id);
      console.log(`\nCampaign ${id}:`);
      // Check if we can access by name or index
      console.log(`- Title (by name): ${data.title}`);
      console.log(`- Title (by index): ${data[2]}`);
      console.log(`- Creator: ${data.creator}`);
      console.log(`- Goal: ${hre.ethers.utils.formatEther(data.goalAmount)} ETH`);
    }
  } catch (e) {
    console.error("❌ Failed to fetch campaigns");
    console.error(e);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
