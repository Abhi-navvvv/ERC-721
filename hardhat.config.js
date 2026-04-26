require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const { ALCHEMY_URL, PRIVATE_KEY } = process.env;
const sepoliaUrl = ALCHEMY_URL || process.env.SEPOLIA_RPC_URL;

module.exports = {
  solidity: {
    version: "0.8.28",
    settings: {
      evmVersion: "cancun"
    }
  },
  networks: {
    ...(sepoliaUrl
      ? {
          sepolia: {
            url: sepoliaUrl,
            accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
          }
        }
      : {})
  }
};