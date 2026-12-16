// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ProductRegistry {
    address public admin;

    struct Product {
        string productId;
        string productHash;
        address currentOwner;
        bool isRegistered;
    }

    // Mapping from Product ID to Product details
    mapping(string => Product) private products;

    // Events for tracking history on-chain
    event ProductRegistered(string productId, string productHash, address indexed manufacturer);
    event OwnershipTransferred(string productId, address indexed oldOwner, address indexed newOwner);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /**
     * @dev Registers a new product digital twin on the blockchain
     * @param _productId The unique physical serial/ID of the product
     * @param _productHash A cryptographic hash of the product's metadata
     */
    function registerProduct(string memory _productId, string memory _productHash) public {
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
    function transferOwnership(string memory _productId, address _newOwner) public {
        Product storage prod = products[_productId];
        
        require(prod.isRegistered, "Product not registered");
        require(prod.currentOwner == msg.sender || msg.sender == admin, "Not authorized to transfer ownership");
        require(_newOwner != address(0), "Invalid new owner address");

        address oldOwner = prod.currentOwner;
        prod.currentOwner = _newOwner;

        emit OwnershipTransferred(_productId, oldOwner, _newOwner);
    }
}
