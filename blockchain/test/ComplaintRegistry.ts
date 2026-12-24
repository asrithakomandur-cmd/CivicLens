
import { expect } from "chai";
import hre from "hardhat";

const { ethers } = await hre.network.create();

describe("ComplaintRegistry", function () {
  async function deployRegistry() {
    const registry = await ethers.deployContract("ComplaintRegistry");
    return registry;
  }

  it("should register a complaint and emit an event", async function () {
    const registry = await deployRegistry();
    const [signer] = await ethers.getSigners();

    const complaintHash = ethers.keccak256(
      ethers.toUtf8Bytes("CivicLens test complaint")
    );

    await expect(registry.registerComplaint(complaintHash))
      .to.emit(registry, "ComplaintRegistered")
      .withArgs(complaintHash, await signer.getAddress(), await ethers.provider.getBlock("latest").then(block => block!.timestamp + 1));
  });

  it("should verify a registered complaint", async function () {
    const registry = await deployRegistry();
    const [signer] = await ethers.getSigners();

    const complaintHash = ethers.keccak256(
      ethers.toUtf8Bytes("Water supply complaint")
    );

    await registry.registerComplaint(complaintHash);

    const result = await registry.verifyComplaint(complaintHash);

    expect(result[0]).to.equal(true);
    expect(result[1]).to.be.greaterThan(0);
    expect(result[2]).to.equal(await signer.getAddress());
  });

  it("should reject duplicate complaint hashes", async function () {
    const registry = await deployRegistry();

    const complaintHash = ethers.keccak256(
      ethers.toUtf8Bytes("Duplicate complaint")
    );

    await registry.registerComplaint(complaintHash);

    await expect(
      registry.registerComplaint(complaintHash)
    ).to.be.revertedWith("Complaint already registered");
  });

  it("should reject an empty complaint hash", async function () {
    const registry = await deployRegistry();

    await expect(
      registry.registerComplaint(ethers.ZeroHash)
    ).to.be.revertedWith("Invalid complaint hash");
  });

  it("should return false for an unknown complaint", async function () {
    const registry = await deployRegistry();

    const unknownHash = ethers.keccak256(
      ethers.toUtf8Bytes("Unknown complaint")
    );

    const result = await registry.verifyComplaint(unknownHash);

    expect(result[0]).to.equal(false);
    expect(result[1]).to.equal(0);
    expect(result[2]).to.equal(ethers.ZeroAddress);
  });
});

