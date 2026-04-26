require("dotenv").config();
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = process.env.NFT_CONTRACT_ADDRESS;
    const tokenId = BigInt(process.env.TOKEN_ID ?? "0");
    const shouldPublicMint = (process.env.DO_PUBLIC_MINT ?? "false").toLowerCase() === "true";

    if (!contractAddress || !ethers.isAddress(contractAddress)) {
        throw new Error("Set NFT_CONTRACT_ADDRESS in .env with a valid deployed MyNFT address");
    }

    const nft = await ethers.getContractAt("MyNFT", contractAddress);

    console.log("Using contract:", contractAddress);
    console.log("ownerOf(token", tokenId.toString() + "):", await nft.ownerOf(tokenId));
    console.log("tokenURI(token", tokenId.toString() + "):", await nft.tokenURI(tokenId));
    console.log("Current tokenCounter:", (await nft.tokenCounter()).toString());

    if (shouldPublicMint) {
        const mintFee = await nft.mintFee();
        const publicMintEnabled = await nft.publicMintEnabled();
        const uri = process.env.PUBLIC_MINT_URI ?? "ipfs://QmExampleCID/public.json";

        if (!publicMintEnabled) {
            throw new Error("Public mint is disabled. Enable it first using owner account.");
        }

        const tx = await nft.publicMint(uri, { value: mintFee });
        await tx.wait();

        const mintedTokenId = (await nft.tokenCounter()) - 1n;
        console.log("Public mint successful. New tokenId:", mintedTokenId.toString());
        console.log("ownerOf(new token):", await nft.ownerOf(mintedTokenId));
        console.log("tokenURI(new token):", await nft.tokenURI(mintedTokenId));
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
