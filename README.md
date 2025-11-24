# CrowdChain - Decentralized Crowdfunding Platform

A blockchain-based crowdfunding platform built with Solidity that allows creators to launch campaigns and accept ETH contributions. If the funding goal is reached by the deadline, creators can withdraw funds; otherwise, contributors get their money back.

## 🌟 Features

- **Create Campaigns**: Launch fundraising campaigns with custom goals and deadlines
- **Contribute with ETH**: Back projects using Ethereum
- **Automatic Refunds**: Get money back if campaigns don't reach their goals
- **Transparent & Secure**: All transactions recorded on blockchain
- **Gas Optimized**: Efficient smart contract design
- **Modern Frontend**: Beautiful, responsive Web3 UI

## 📋 Project Structure

```
test_1/
├── contracts/
│   └── CrowdFunding.sol          # Main smart contract (heavily documented)
├── frontend/
│   ├── index.html                # Main HTML structure
│   ├── styles.css                # Premium dark theme with glassmorphism
│   ├── app.js                    # Wallet connection and UI logic
│   ├── contract.js               # Smart contract interaction layer
│   ├── utils.js                  # Helper functions
│   └── config.js                 # Contract ABI and configuration
├── test/
│   └── CrowdFunding.test.js      # Comprehensive test suite
├── scripts/
│   └── deploy.js                 # Deployment script
├── SEPOLIA_SETUP.md              # Complete testnet setup guide
├── hardhat.config.js             # Hardhat configuration
└── package.json                  # Dependencies
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MetaMask wallet (for frontend and deployment)

### Installation

```bash
# Install dependencies
npm install

# Install dotenv for environment variables
npm install --save-dev dotenv

# Compile smart contracts
npm run compile

# Run tests
npm test
```

## 🎨 Frontend Setup

### Local Development (Recommended for Testing)

1. **Start Hardhat Local Node**
   ```bash
   npx hardhat node
   ```
   This starts a local Ethereum network on `http://localhost:8545`

2. **Deploy Contract to Local Network**
   ```bash
   # In a new terminal
   npx hardhat run scripts/deploy.js --network localhost
   ```
   
   Copy the deployed contract address from the output.

3. **Configure Frontend**
   
   Open `frontend/config.js` and:
   - Uncomment the localhost contract address line
   - Paste your deployed contract address
   - Comment out the Sepolia placeholder

   ```javascript
   const CONFIG = {
       // For local development:
       CONTRACT_ADDRESS: '0x5FbDB2315678afecb367f032d93F642f64180aa3', // Your address here
       
       // For Sepolia testnet:
       // CONTRACT_ADDRESS: 'YOUR_SEPOLIA_CONTRACT_ADDRESS',
       // ...
   }
   ```

4. **Connect MetaMask to Localhost**
   - Open MetaMask
   - Add Network → Add network manually
   - Network Name: `Localhost 8545`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `1337`
   - Currency: `ETH`

5. **Import Test Account**
   
   When you started `npx hardhat node`, it showed 20 accounts with private keys. Import one:
   - MetaMask → Account menu → Import Account
   - Paste a private key from the terminal
   - You'll have 10,000 test ETH!

6. **Open Frontend**
   ```bash
   # Simple way - just open in browser
   open frontend/index.html
   
   # OR use a local server (recommended)
   npx serve frontend
   # Then open http://localhost:3000
   ```

7. **Connect Wallet**
   - Click "Connect Wallet"
   - Approve in MetaMask
   - Start creating and funding campaigns!

### Sepolia Testnet Deployment (For Portfolio)

For deploying to Sepolia testnet (real blockchain, free test ETH), follow the comprehensive guide:

📖 **[Read the complete Sepolia Setup Guide](SEPOLIA_SETUP.md)**

Quick overview:
1. Get free Alchemy API key
2. Get free Sepolia ETH from faucets
3. Configure `.env` file
4. Deploy: `npx hardhat run scripts/deploy.js --network sepolia`
5. Update `frontend/config.js` with deployed address
6. Switch MetaMask to Sepolia network

## 🧪 Testing

The project includes a comprehensive test suite covering:
- Campaign creation and validation
- ETH contributions
- Successful withdrawals
- Failed campaign refunds
- Edge cases

```bash
# Run all tests
npm test

# Run with gas reporting
REPORT_GAS=true npm test
```

**Current Test Results**: ✅ 8/8 tests passing

## 📖 How It Works

### For Creators:

1. **Create a Campaign**
   - Connect wallet to frontend  - Click "Create Campaign"
   - Fill in title, description, goal (ETH), and duration (days)
   - Confirm transaction in MetaMask

2. **Wait for Funding**
   - Others contribute ETH to your campaign
   - Track progress in real-time on the dashboard

3. **Withdraw Funds** (if goal reached after deadline)
   - Open your campaign
   - Click "Withdraw Funds"
   - ETH sent to your wallet!

### For Backers:

1. **Browse Campaigns**
   - View all campaigns on the dashboard
   - Filter by Active, Successful, or Ended
   - Click any campaign for details

2. **Contribute ETH**
   - Enter amount in ETH
   - Click "Contribute"
   - Confirm in MetaMask

3. **Get Refund** (if campaign fails to reach goal)
   - After deadline, if goal not met
   - Click "Request Refund"
   - Get your ETH back!

## 🔐 Security Features

- **Reentrancy Protection**: Follows Checks-Effects-Interactions pattern
- **Access Control**: Only creators can withdraw their campaign funds
- **Input Validation**: All inputs validated before state changes
- **Double-Spend Protection**: Prevents double withdrawals and refunds

## 🛠️ Technology Stack

### Smart Contract
- **Solidity ^0.8.20**: Smart contract language
- **Hardhat**: Development framework
- **Ethers.js**: Blockchain interaction library
- **Chai**: Testing framework

### Frontend
- **HTML5**: Semantic structure
- **CSS3**: Custom styling with CSS variables
- **Vanilla JavaScript**: No framework dependencies
- **Ethers.js v5**: Web3 blockchain interaction
- **MetaMask**: Wallet integration

## 📊 Contract Functions

### Write Functions (Cost Gas)
- `createCampaign()` - Create new campaign
- `contribute()` - Contribute ETH to campaign
- `withdrawFunds()` - Creator claims successful campaign funds
- `getRefund()` - Backer claims refund from failed campaign

### Read Functions (Free)
- `getCampaign()` - Get campaign details
- `getAllCampaigns()` - Get all campaign IDs
- `getContributionCount()` - Number of contributions
- `getContributorAmount()` - Amount contributed by address
- `isCampaignSuccessful()` - Check if goal was met

## 🎯 Project Checklist

### Completed ✅
- [x] Smart contract with full documentation
- [x] Comprehensive test suite (8/8 passing)
- [x] Deployment scripts
- [x] Beautiful Web3 frontend
- [x] Complete Sepolia testnet setup guide
- [x] Responsive design
- [x] MetaMask integration

### Next Steps for Portfolio
- [ ] Deploy to Sepolia testnet
- [ ] Verify contract on Etherscan
- [ ] Deploy frontend to Vercel/Netlify
- [ ] Create demo video
- [ ] Add to GitHub with good README

## 💡 Learning Resources

- [Solidity Documentation](https://docs.soliditylang.org/)
- [Hardhat Guides](https://hardhat.org/tutorial)
- [Ethers.js Docs](https://docs.ethers.org/)
- [Smart Contract Security](https://consensys.github.io/smart-contract-best-practices/)

## 🎨 Frontend Features

- **Premium Dark Theme**: Modern glassmorphism design
- **Responsive**: Works on mobile, tablet, and desktop
- **Real-time Updates**: Live blockchain event listening
- **Smooth Animations**: Hover effects and transitions
- **Toast Notifications**: User-friendly success/error messages
- **Loading States**: Clear feedback during transactions
- **Campaign Filtering**: Active, Successful, Ended views

## 📝 License

MIT

## 🙋 Getting Help

This project was built specifically for learning blockchain development. Every line of code is documented.

**For Smart Contract Questions:**
1. Read the inline comments in `contracts/CrowdFunding.sol`
2. Check the test file to see how functions are used
3. Review Solidity documentation

**For Frontend Questions:**
1. Check `frontend/app.js` for wallet connection logic
2. Review `frontend/contract.js` for blockchain interaction
3. See `frontend/utils.js` for helper functions

**For Deployment Questions:**
1. Read [SEPOLIA_SETUP.md](SEPOLIA_SETUP.md) for complete testnet guide
2. Check Hardhat documentation for deployment
3. Verify your `.env` file is configured correctly

---

**Built with ❤️ for learning blockchain development**
