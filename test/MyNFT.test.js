const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyNFT", function () {
    const DEFAULT_MAX_SUPPLY = 3n;
    const DEFAULT_MINT_FEE = ethers.parseEther("0.01");
    const SAMPLE_URI = "ipfs://QmExampleCID/1.json";

    async function deployNFT(maxSupply = DEFAULT_MAX_SUPPLY, mintFee = DEFAULT_MINT_FEE) {
        const [owner, addr1, addr2] = await ethers.getSigners();
        const NFT = await ethers.getContractFactory("MyNFT");
        const nft = await NFT.deploy(maxSupply, mintFee);
        await nft.waitForDeployment();
        return { nft, owner, addr1, addr2 };
    }

    it("sets the correct token details and config", async function () {
        const { nft } = await deployNFT();
        expect(await nft.name()).to.equal("MyNFT");
        expect(await nft.symbol()).to.equal("MNFT");
        expect(await nft.maxSupply()).to.equal(DEFAULT_MAX_SUPPLY);
        expect(await nft.mintFee()).to.equal(DEFAULT_MINT_FEE);
    });

    it("owner can mint and ownership is tracked via balanceOf/ownerOf", async function () {
        const { nft, addr1 } = await deployNFT();

        await nft.mintNFT(addr1.address);

        expect(await nft.balanceOf(addr1.address)).to.equal(1n);
        expect(await nft.ownerOf(0)).to.equal(addr1.address);
    });

    it("owner can mint two NFTs to different addresses", async function () {
        const { nft, addr1, addr2 } = await deployNFT();

        await nft.mintNFT(addr1.address);
        await nft.mintNFT(addr2.address);

        expect(await nft.ownerOf(0)).to.equal(addr1.address);
        expect(await nft.ownerOf(1)).to.equal(addr2.address);
    });

    it("stores and returns metadata with setTokenURI and tokenURI", async function () {
        const { nft, addr1 } = await deployNFT();

        await nft.mintNFT(addr1.address);
        await nft.setTokenURI(0, SAMPLE_URI);

        expect(await nft.tokenURI(0)).to.equal(SAMPLE_URI);
    });

    it("reverts public mint when fee is insufficient", async function () {
        const { nft, addr1 } = await deployNFT();

        await nft.setPublicMintEnabled(true);

        await expect(
            nft.connect(addr1).publicMint(SAMPLE_URI, {
                value: ethers.parseEther("0.001")
            })
        ).to.be.revertedWithCustomError(nft, "IncorrectMintFee");
    });

    it("reverts minting after max supply is reached", async function () {
        const { nft, addr1, addr2 } = await deployNFT(2n, DEFAULT_MINT_FEE);

        await nft.mintNFT(addr1.address);
        await nft.mintNFT(addr2.address);

        await expect(
            nft.mintNFT(addr1.address)
        ).to.be.revertedWithCustomError(nft, "MaxSupplyReached");
    });

    it("pause prevents both owner and public minting", async function () {
        const { nft, addr1 } = await deployNFT();

        await nft.setPublicMintEnabled(true);
        await nft.pause();

        await expect(
            nft.mintNFT(addr1.address)
        ).to.be.revertedWithCustomError(nft, "EnforcedPause");

        await expect(
            nft.connect(addr1).publicMint(SAMPLE_URI, { value: DEFAULT_MINT_FEE })
        ).to.be.revertedWithCustomError(nft, "EnforcedPause");
    });

    it("emits NFTMinted on successful public mint", async function () {
        const { nft, addr1 } = await deployNFT();

        await nft.setPublicMintEnabled(true);

        await expect(
            nft.connect(addr1).publicMint(SAMPLE_URI, { value: DEFAULT_MINT_FEE })
        )
            .to.emit(nft, "NFTMinted")
            .withArgs(addr1.address, 0, SAMPLE_URI, DEFAULT_MINT_FEE);

        expect(await nft.ownerOf(0)).to.equal(addr1.address);
        expect(await nft.tokenURI(0)).to.equal(SAMPLE_URI);
    });

    it("rejects owner-only functions for non-owner", async function () {
        const { nft, addr1, addr2 } = await deployNFT();

        await expect(
            nft.connect(addr1).mintNFT(addr2.address)
        ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });
});
