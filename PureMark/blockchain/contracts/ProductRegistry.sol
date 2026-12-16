// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ProductRegistry {
    address public admin;
    bool public paused;

    struct Product {
        string productId;
        string productHash;
        address currentOwner;
        bool isRegistered;
    }

    // Mapping from Product ID to Product details
    mapping(string => Product) private products;

    // Mapping of authorized manufacturers who can mint digital twins
    mapping(address => bool) public manufacturers;

    // Events for tracking history on-chain
    event ProductRegistered(string productId, string productHash, address indexed manufacturer);
    event OwnershipTransferred(string productId, address indexed oldOwner, address indexed newOwner);
    event ManufacturerAdded(address indexed manufacturer);
    event ManufacturerRemoved(address indexed manufacturer);
    event PausedStateChanged(bool paused);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this");
        _;
    }

    modifier onlyAuthorized() {
        require(msg.sender == admin || manufacturers[msg.sender], "Not authorized to register products");
        _;
    }

    modifier whenNotPaused() {
        require(!paused, "Contract is currently paused");
        _;
    }

    constructor() {
        admin = msg.sender;
        manufacturers[msg.sender] = true; // Admin is whitelisted by default
    }

    /**
     * @dev Pauses/unpauses write actions on the contract
     */
    function setPaused(bool _paused) public onlyAdmin {
        paused = _paused;
        emit PausedStateChanged(_paused);
    }

    /**
     * @dev Whitelists a new luxury manufacturer wallet address
     */
    function addManufacturer(address _manufacturer) public onlyAdmin {
        require(_manufacturer != address(0), "Invalid address");
        manufacturers[_manufacturer] = true;
        emit ManufacturerAdded(_manufacturer);
    }

    /**
     * @dev Removes an authorized manufacturer wallet address
     */
    function removeManufacturer(address _manufacturer) public onlyAdmin {
        require(_manufacturer != address(0), "Invalid address");
        manufacturers[_manufacturer] = false;
        emit ManufacturerRemoved(_manufacturer);
    }

    /**
     * @dev Registers a new product digital twin on the blockchain
     * @param _productId The unique physical serial/ID of the product
     * @param _productHash A cryptographic hash of the product's metadata
     */
    function registerProduct(string memory _productId, string memory _productHash) public onlyAuthorized whenNotPaused {
        require(!products[_productId].isRegistered, "Product already registered");
        
        products[_productId] = Product({
            productId: _productId,
            productHash: _productHash,
            currentOwner: msg.sender,
            isRegistered: true
        });

        emit ProductRegistered(_productId, _productHash, msg.sender);
    }

    /**
     * @dev Verifies if a product exists and returns its immutable data
     * @param _productId The unique physical serial/ID of the product
     * @return isAuthentic Boolean indicating if the product exists on-chain
     * @return productHash The metadata hash to compare against the centralized DB
     * @return currentOwner The wallet address of the current owner
     */
    function verifyProduct(string memory _productId) public view returns (bool isAuthentic, string memory productHash, address currentOwner) {
        Product memory prod = products[_productId];
        
        if (!prod.isRegistered) {
            return (false, "", address(0));
        }
        
        return (true, prod.productHash, prod.currentOwner);
    }

    /**
     * @dev Transfers ownership of a product to a new wallet address
     * @param _productId The unique physical serial/ID of the product
     * @param _newOwner The wallet address of the buyer/new owner
     */
    function transferOwnership(string memory _productId, address _newOwner) public whenNotPaused {
        Product storage prod = products[_productId];
        
        require(prod.isRegistered, "Product not registered");
        require(prod.currentOwner == msg.sender || msg.sender == admin, "Not authorized to transfer ownership");
        require(_newOwner != address(0), "Invalid new owner address");

        address oldOwner = prod.currentOwner;
        prod.currentOwner = _newOwner;

        emit OwnershipTransferred(_productId, oldOwner, _newOwner);
    }
}
