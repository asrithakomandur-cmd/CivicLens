
import { network } from "hardhat";

async function main() {
  const { ethers } = await network.create();

  console.log("Deploying CivicLens ComplaintRegistry...");

  const registry = await ethers.deployContract("ComplaintRegistry");

  await registry.waitForDeployment();

  const address = await registry.getAddress();

  console.log("ComplaintRegistry deployed successfully!");
  console.log("Contract address:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

