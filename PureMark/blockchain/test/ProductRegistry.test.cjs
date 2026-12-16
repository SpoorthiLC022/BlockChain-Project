const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ProductRegistry Smart Contract", function () {
  let ProductRegistry;
  let registry;
  let admin;
  let manufacturer;
  let retailer;
  let customer;
  let unauthorized;

  beforeEach(async function () {
    [admin, manufacturer, retailer, customer, unauthorized] = await ethers.getSigners();
    ProductRegistry = await ethers.getContractFactory("ProductRegistry");
    registry = await ProductRegistry.deploy();
    await registry.deployed();
  });

  describe("Deployment & Initial State", function () {
    it("Should set deployer as admin and whitelist admin as manufacturer", async function () {
      expect(await registry.admin()).to.equal(admin.address);
      expect(await registry.manufacturers(admin.address)).to.equal(true);
      expect(await registry.paused()).to.equal(false);
    });
  });

  describe("Manufacturer Whitelist Management", function () {
    it("Should allow admin to add and remove manufacturers", async function () {
      await registry.addManufacturer(manufacturer.address);
      expect(await registry.manufacturers(manufacturer.address)).to.equal(true);

      await registry.removeManufacturer(manufacturer.address);
      expect(await registry.manufacturers(manufacturer.address)).to.equal(false);
    });

    it("Should reject non-admin adding or removing manufacturers", async function () {
      let failed = false;
      try {
        await registry.connect(unauthorized).addManufacturer(manufacturer.address);
      } catch (err) {
        failed = err.message.includes("Only admin can perform this");
      }
      expect(failed).to.equal(true);
    });

    it("Should reject zero address when adding manufacturer", async function () {
      let failed = false;
      try {
        await registry.addManufacturer(ethers.constants.AddressZero);
      } catch (err) {
        failed = err.message.includes("Invalid address");
      }
      expect(failed).to.equal(true);
    });
  });

  describe("Product Registration & Verification", function () {
    it("Should allow admin or whitelisted manufacturer to register a product and verify it", async function () {
      const productId = "PRD-8X9B-2023";
      const productHash = "QmYwAPJth4r2hi4fDz5J5T57T54G8882L1A6T59B4Y6Z";

      await registry.addManufacturer(manufacturer.address);
      const tx = await registry.connect(manufacturer).registerProduct(productId, productHash);
      const receipt = await tx.wait();

      const regEvent = receipt.events.find((e) => e.event === "ProductRegistered");
      expect(regEvent.args.productId).to.equal(productId);
      expect(regEvent.args.productHash).to.equal(productHash);
      expect(regEvent.args.manufacturer).to.equal(manufacturer.address);

      const [isAuthentic, hash, owner] = await registry.verifyProduct(productId);
      expect(isAuthentic).to.equal(true);
      expect(hash).to.equal(productHash);
      expect(owner).to.equal(manufacturer.address);
    });

    it("Should return false for unregistered products", async function () {
      const [isAuthentic, hash, owner] = await registry.verifyProduct("PRD-FAKE-999");
      expect(isAuthentic).to.equal(false);
      expect(hash).to.equal("");
      expect(owner).to.equal(ethers.constants.AddressZero);
    });

    it("Should reject duplicate product IDs", async function () {
      await registry.registerProduct("PRD-001", "QmHash1");
      let failed = false;
      try {
        await registry.registerProduct("PRD-001", "QmHash2");
      } catch (err) {
        failed = err.message.includes("Product already registered");
      }
      expect(failed).to.equal(true);
    });

    it("Should reject registration from unauthorized addresses", async function () {
      let failed = false;
      try {
        await registry.connect(unauthorized).registerProduct("PRD-UNAUTH", "QmHash");
      } catch (err) {
        failed = err.message.includes("Not authorized to register products");
      }
      expect(failed).to.equal(true);
    });
  });

  describe("Ownership Transfers", function () {
    beforeEach(async function () {
      await registry.registerProduct("PRD-8X9B-2023", "QmHashValid");
    });

    it("Should transfer ownership from current owner to retailer, then to customer", async function () {
      const tx1 = await registry.transferOwnership("PRD-8X9B-2023", retailer.address);
      const receipt1 = await tx1.wait();
      const ev1 = receipt1.events.find((e) => e.event === "OwnershipTransferred");
      expect(ev1.args.oldOwner).to.equal(admin.address);
      expect(ev1.args.newOwner).to.equal(retailer.address);

      const tx2 = await registry.connect(retailer).transferOwnership("PRD-8X9B-2023", customer.address);
      const receipt2 = await tx2.wait();
      const ev2 = receipt2.events.find((e) => e.event === "OwnershipTransferred");
      expect(ev2.args.oldOwner).to.equal(retailer.address);
      expect(ev2.args.newOwner).to.equal(customer.address);

      const [, , currentOwner] = await registry.verifyProduct("PRD-8X9B-2023");
      expect(currentOwner).to.equal(customer.address);
    });

    it("Should reject unauthorized ownership transfer", async function () {
      await registry.transferOwnership("PRD-8X9B-2023", retailer.address);
      let failed = false;
      try {
        await registry.connect(unauthorized).transferOwnership("PRD-8X9B-2023", customer.address);
      } catch (err) {
        failed = err.message.includes("Not authorized to transfer ownership");
      }
      expect(failed).to.equal(true);
    });

    it("Should reject transfer to zero address", async function () {
      let failed = false;
      try {
        await registry.transferOwnership("PRD-8X9B-2023", ethers.constants.AddressZero);
      } catch (err) {
        failed = err.message.includes("Invalid new owner address");
      }
      expect(failed).to.equal(true);
    });
  });

  describe("Emergency Pause Circuit Breaker", function () {
    it("Should block registerProduct and transferOwnership when paused", async function () {
      await registry.registerProduct("PRD-PAUSE-1", "QmHash");
      await registry.setPaused(true);
      expect(await registry.paused()).to.equal(true);

      let regFailed = false;
      try {
        await registry.registerProduct("PRD-PAUSE-2", "QmHash2");
      } catch (err) {
        regFailed = err.message.includes("Contract is currently paused");
      }
      expect(regFailed).to.equal(true);

      let txFailed = false;
      try {
        await registry.transferOwnership("PRD-PAUSE-1", customer.address);
      } catch (err) {
        txFailed = err.message.includes("Contract is currently paused");
      }
      expect(txFailed).to.equal(true);

      await registry.setPaused(false);
      await registry.transferOwnership("PRD-PAUSE-1", customer.address);
      const [, , owner] = await registry.verifyProduct("PRD-PAUSE-1");
      expect(owner).to.equal(customer.address);
    });
  });
});
