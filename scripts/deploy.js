require("dotenv").config();
const hre = require("hardhat");
const { ethers, network } = hre;

async function main() {
    const [deployer] = await ethers.getSigners();
    const maxSupply = BigInt(process.env.MAX_SUPPLY ?? "1000");
    const mintFee = ethers.parseEther(process.env.MINT_FEE_ETH ?? "0.01");
    const sampleUri1 = process.env.SAMPLE_TOKEN_URI_1 ?? "ipfs://QmExampleCID/1.json";
    const sampleUri2 = process.env.SAMPLE_TOKEN_URI_2 ?? "ipfs://QmExampleCID/2.json";
    const sampleUri3 = process.env.SAMPLE_TOKEN_URI_3 ?? "ipfs://QmExampleCID/3.json";

    let mintToAddress1 = process.env.MINT_TO_ADDRESS_1;
    let mintToAddress2 = process.env.MINT_TO_ADDRESS_2;

    if (network.name === "hardhat" || network.name === "localhost") {
        if (!mintToAddress1 || !mintToAddress2) {
            const signers = await ethers.getSigners();
            mintToAddress1 = mintToAddress1 ?? signers[1].address;
            mintToAddress2 = mintToAddress2 ?? signers[2].address;
        }
    } else {
        mintToAddress1 = mintToAddress1 ?? deployer.address;
        mintToAddress2 = mintToAddress2 ?? "0x000000000000000000000000000000000000dEaD";
    }

    if (!ethers.isAddress(mintToAddress1) || !ethers.isAddress(mintToAddress2)) {
        throw new Error("MINT_TO_ADDRESS_1 and MINT_TO_ADDRESS_2 must be valid addresses");
    }

    if (mintToAddress1.toLowerCase() === mintToAddress2.toLowerCase()) {
        throw new Error("MINT_TO_ADDRESS_1 and MINT_TO_ADDRESS_2 must be different addresses");
    }

    console.log("Deploying from:", deployer.address);
    console.log("Network:", network.name);
    console.log("Using maxSupply:", maxSupply.toString());
    console.log("Using mintFee:", ethers.formatEther(mintFee), "ETH");
    console.log("Mint recipient #1:", mintToAddress1);
    console.log("Mint recipient #2:", mintToAddress2);

    const NFT = await ethers.getContractFactory("MyNFT");
    const nft = await NFT.deploy(maxSupply, mintFee);
    await nft.waitForDeployment();
    const nftAddress = await nft.getAddress();
    console.log("Contract deployed to:", nftAddress);

    let tx = await nft.mintNFTWithURI(mintToAddress1, sampleUri1);
    await tx.wait();
    console.log("Token 0 minted to", mintToAddress1);

    tx = await nft.mintNFTWithURI(mintToAddress2, sampleUri2);
    await tx.wait();
    console.log("Token 1 minted to", mintToAddress2);

    tx = await nft.setPublicMintEnabled(true);
    await tx.wait();
    console.log("Public mint enabled:", await nft.publicMintEnabled());

    tx = await nft.publicMint(sampleUri3, { value: mintFee });
    await tx.wait();
    console.log("Token 2 minted to", deployer.address, "via public mint");

    console.log("Owner of token 0:", await nft.ownerOf(0));
    console.log("Token URI of token 0:", await nft.tokenURI(0));
    console.log("Owner of token 1:", await nft.ownerOf(1));
    console.log("Token URI of token 1:", await nft.tokenURI(1));
    console.log("Owner of token 2:", await nft.ownerOf(2));
    console.log("Token URI of token 2:", await nft.tokenURI(2));
    console.log("Balance of recipient #1:", (await nft.balanceOf(mintToAddress1)).toString());
    console.log("Balance of recipient #2:", (await nft.balanceOf(mintToAddress2)).toString());
    console.log("Balance of deployer:", (await nft.balanceOf(deployer.address)).toString());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
