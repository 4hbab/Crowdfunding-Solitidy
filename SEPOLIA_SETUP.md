# Sepolia Testnet Setup Guide 🌐

This guide will walk you through setting up everything you need to deploy and test your CrowdFunding smart contract on the Sepolia testnet - **completely FREE!**

## Prerequisites

- Node.js and npm installed
- Your CrowdFunding project

## Step 1: Install MetaMask Wallet 🦊

1. **Install MetaMask**
   - Go to [metamask.io](https://metamask.io/)
   - Click "Download" and install the browser extension
   - Follow the setup wizard to create a new wallet
   - **IMPORTANT**: Save your Secret Recovery Phrase in a safe place!

2. **Switch to Sepolia Network**
   - Open MetaMask
   - Click the network dropdown (top left)
   - Toggle "Show test networks" in settings if you don't see Sepolia
   - Select "Sepolia test network"

## Step 2: Get Free Alchemy API Key 🔑

Alchemy provides free RPC endpoints to connect to Sepolia.

1. **Sign up for Alchemy**
   - Go to [alchemy.com](https://www.alchemy.com/)
   - Click "Sign Up" (it's FREE!)
   - Create an account

2. **Create an App**
   - Click "Create App" or "+ Create new app"
   - Name: "CrowdFunding DApp"
   - Chain: Ethereum
   - Network: Sepolia
   - Click "Create app"

3. **Get Your API Key**
   - Click on your app
   - Click "API Key" button
   - Copy the HTTPS URL (looks like: `https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY`)
   - Save this URL!

> **Alternative**: You can use [Infura](https://infura.io/) instead - same process, also FREE!

## Step 3: Get Free Test ETH from Faucets 💰

You need test ETH to deploy your contract and test transactions.

**Recommended Faucets** (all FREE):

1. **Alchemy Sepolia Faucet** (easiest)
   - Go to [sepoliafaucet.com](https://sepoliafaucet.com/)
   - Sign in with Alchemy account
   - Enter your MetaMask wallet address
   - Click "Send Me ETH"
   - You'll receive 0.5 Sepolia ETH

2. **Sepolia PoW Faucet**
   - Go to [sepolia-faucet.pk910.de](https://sepolia-faucet.pk910.de/)
   - Enter your wallet address
   - Complete mining or captcha
   - Receive test ETH

3. **Google Cloud Faucet**
   - Go to [cloud.google.com/application/web3/faucet/ethereum/sepolia](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
   - Sign in with Google
   - Request test ETH

> **Note**: Faucets have rate limits. If one doesn't work, try another. You only need about 0.1 ETH to get started.

## Step 4: Configure Your Project ⚙️

1. **Install Required Packages**
   ```bash
   npm install --save-dev dotenv
   ```

2. **Create `.env` File**
   Create a file called `.env` in your project root:
   ```bash
   ALCHEMY_API_KEY=your_alchemy_https_url_here
   SEPOLIA_PRIVATE_KEY=your_metamask_private_key_here
   ETHERSCAN_API_KEY=optional_for_verification
   ```

3. **Get Your Private Key from MetaMask**
   > ⚠️ **SECURITY WARNING**: Never share your private key or commit `.env` to git!
   
   - Open MetaMask
   - Click the three dots (⋮)
   - Account Details → Show Private Key
   - Enter your password
   - Copy the private key
   - Paste it in `.env` file

4. **Update `.gitignore`**
   Make sure `.env` is in your `.gitignore`:
   ```
   node_modules/
   .env
   artifacts/
   cache/
   ```

5. **Update `hardhat.config.js`**
   ```javascript
   require("@nomicfoundation/hardhat-toolbox");
   require("dotenv").config();

   module.exports = {
     solidity: "0.8.20",
     networks: {
       sepolia: {
         url: process.env.ALCHEMY_API_KEY,
         accounts: [process.env.SEPOLIA_PRIVATE_KEY]
       }
     }
   };
   ```

## Step 5: Deploy to Sepolia 🚀

1. **Compile Your Contract**
   ```bash
   npm run compile
   ```

2. **Deploy to Sepolia**
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

3. **Save the Contract Address**
   The deployment script will output your contract address:
   ```
   CrowdFunding deployed to: 0x1234...5678
   ```
   Copy this address - you'll need it for the frontend!

## Step 6: Verify Contract on Etherscan (Optional) ✅

1. **Get Etherscan API Key** (FREE)
   - Go to [etherscan.io](https://etherscan.io/)
   - Sign up for free account
   - Go to API Keys
   - Create new API key
   - Copy and add to `.env` file

2. **Install Verification Plugin**
   ```bash
   npm install --save-dev @nomicfoundation/hardhat-verify
   ```

3. **Update `hardhat.config.js`**
   ```javascript
   require("@nomicfoundation/hardhat-verify");
   
   module.exports = {
     // ... existing config ...
     etherscan: {
       apiKey: process.env.ETHERSCAN_API_KEY
     }
   };
   ```

4. **Verify Your Contract**
   ```bash
   npx hardhat verify --network sepolia YOUR_CONTRACT_ADDRESS
   ```

## Step 7: Use Frontend with Sepolia 🎨

1. **Update `frontend/config.js`**
   - Change `CONTRACT_ADDRESS` to your Sepolia contract address
   - Change `NETWORK_ID` to `11155111` (Sepolia chain ID)

2. **Connect MetaMask**
   - Make sure MetaMask is on Sepolia network
   - Open `frontend/index.html` in browser
   - Click "Connect Wallet"
   - Approve connection in MetaMask

3. **Start Testing!**
   - Create campaigns
   - Contribute test ETH
   - Test all functionality with real blockchain transactions!

## Troubleshooting 🔧

**Problem**: "Insufficient funds for intrinsic transaction cost"
- **Solution**: Get more test ETH from faucets

**Problem**: "Network error" or "Cannot connect"
- **Solution**: Check your Alchemy API key is correct in `.env`

**Problem**: MetaMask shows wrong network
- **Solution**: Switch to Sepolia in MetaMask network dropdown

**Problem**: Transaction fails
- **Solution**: Check contract address in `config.js` is correct

## Cost Summary 💵

- MetaMask: **FREE** ✅
- Alchemy API: **FREE** (generous free tier) ✅
- Sepolia Test ETH: **FREE** (from faucets) ✅
- Etherscan API: **FREE** (optional) ✅
- Deploying to Sepolia: **FREE** (uses test ETH) ✅

**Total Cost: $0.00** 🎉

## Next Steps

Once everything is working on Sepolia, you can:
1. Share the Sepolia Etherscan link to your contract (for portfolio)
2. Deploy a frontend to Vercel/Netlify (also free!)
3. If ready for production, deploy to Ethereum mainnet (requires real ETH)

---

**Questions?** Check the [Hardhat Documentation](https://hardhat.org/hardhat-runner/docs/guides/deploying) or [Alchemy Guides](https://docs.alchemy.com/docs/how-to-deploy-a-smart-contract-to-ethereum).
