# ERC-721 NFT Lab (Hardhat + OpenZeppelin)

This project implements an ERC-721 NFT contract for the three assessment tasks:

- Task 1: Basic owner-minted NFT deployment and ownership verification
- Task 2: Metadata URI support using IPFS-style URIs
- Task 3: Fee-based/public minting, max supply, pause controls, and reentrancy-safe logic

## Stack

- Solidity `^0.8.20`
- Hardhat
- OpenZeppelin Contracts
- Ethers.js
- dotenv

## Environment Variables

Create/update `.env`:

```env
ALCHEMY_URL=https://eth-sepolia.g.alchemy.com/v2/your_key
PRIVATE_KEY=0xyour_private_key

MAX_SUPPLY=1000
MINT_FEE_ETH=0.01

MINT_TO_ADDRESS_1=0xRecipientAddressOne
MINT_TO_ADDRESS_2=0xRecipientAddressTwo

SAMPLE_TOKEN_URI_1=ipfs://<metadata_cid_1>
SAMPLE_TOKEN_URI_2=ipfs://<metadata_cid_2>
SAMPLE_TOKEN_URI_3=ipfs://<metadata_cid_3>

NFT_CONTRACT_ADDRESS=0xDeployedContractAddress
TOKEN_ID=0
DO_PUBLIC_MINT=false
PUBLIC_MINT_URI=ipfs://<metadata_cid_public>
```

## Task 1 (Basic ERC-721)

### Run tests

```bash
npm test
```

### Deploy locally and mint to two different addresses

```bash
npm run deploy:local
```

The script deploys the contract and mints token `0` and token `1` to two distinct addresses, then prints `ownerOf()` results.

## Task 2 (Metadata + IPFS)

Metadata samples are provided in:

- `metadata/nft-1.json`
- `metadata/nft-2.json`
- `metadata/nft-3.json`

Upload these files to IPFS (Pinata, NFT.Storage, Web3.Storage, or IPFS Desktop), then use returned `ipfs://...` URIs in `.env`.

The contract supports:

- `mapping(uint256 => string)` token URI storage
- `setTokenURI(uint256 tokenId, string uri)`
- `tokenURI(uint256 tokenId)` override

## Task 3 (Scalable + Secure Features)

Implemented features include:

- Payable public mint with fee check
- Max supply cap
- Auto-increment token IDs
- Mint event emission
- Pause/unpause controls
- Owner access control + public mint toggle
- Reentrancy guard for payable flows

## Deploy to Sepolia

```bash
npm run deploy:sepolia
```

## Interact With Deployed Contract

Read `ownerOf()` and `tokenURI()` from a deployed contract:

```bash
npm run interact:sepolia
```

Optional public mint via interaction script:

1. Set `DO_PUBLIC_MINT=true`
2. Set `PUBLIC_MINT_URI=ipfs://...`
3. Run `npm run interact:sepolia`