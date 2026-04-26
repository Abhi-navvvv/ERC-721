// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract MyNFT is ERC721, Ownable, Pausable, ReentrancyGuard {
    uint256 public tokenCounter;
    uint256 public mintFee;
    uint256 public immutable maxSupply;
    bool public publicMintEnabled;

    mapping(uint256 => string) private _tokenURIs;

    event NFTMinted(address indexed to, uint256 indexed tokenId, string uri, uint256 feePaid);
    event PublicMintStatusUpdated(bool enabled);
    event MintFeeUpdated(uint256 newMintFee);

    error MaxSupplyReached();
    error IncorrectMintFee();
    error PublicMintDisabled();
    error NoFundsToWithdraw();
    error WithdrawFailed();

    constructor(uint256 maxSupply_, uint256 mintFee_)
        ERC721("MyNFT", "MNFT")
        Ownable(msg.sender)
    {
        require(maxSupply_ > 0, "Max supply must be greater than zero");
        maxSupply = maxSupply_;
        mintFee = mintFee_;
    }

    function mintNFT(address to) external onlyOwner whenNotPaused returns (uint256) {
        return _mintWithURI(to, "", 0);
    }

    function mintNFTWithURI(address to, string calldata uri) external onlyOwner whenNotPaused returns (uint256) {
        return _mintWithURI(to, uri, 0);
    }

    function publicMint(string calldata uri) external payable nonReentrant whenNotPaused returns (uint256) {
        if (!publicMintEnabled) revert PublicMintDisabled();
        if (msg.value < mintFee) revert IncorrectMintFee();
        return _mintWithURI(msg.sender, uri, msg.value);
    }

    function setTokenURI(uint256 tokenId, string calldata uri) external onlyOwner {
        _requireOwned(tokenId);
        _tokenURIs[tokenId] = uri;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return _tokenURIs[tokenId];
    }

    function setMintFee(uint256 newMintFee) external onlyOwner {
        mintFee = newMintFee;
        emit MintFeeUpdated(newMintFee);
    }

    function setPublicMintEnabled(bool enabled) external onlyOwner {
        publicMintEnabled = enabled;
        emit PublicMintStatusUpdated(enabled);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function withdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        if (balance == 0) revert NoFundsToWithdraw();

        (bool success, ) = payable(owner()).call{value: balance}("");
        if (!success) revert WithdrawFailed();
    }

    function _mintWithURI(address to, string memory uri, uint256 feePaid) internal returns (uint256 tokenId) {
        if (tokenCounter >= maxSupply) revert MaxSupplyReached();

        tokenId = tokenCounter;
        tokenCounter = tokenId + 1;

        _safeMint(to, tokenId);
        if (bytes(uri).length > 0) {
            _tokenURIs[tokenId] = uri;
        }

        emit NFTMinted(to, tokenId, uri, feePaid);
    }
}