const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    const HealthcareAccessLog = await hre.ethers.getContractFactory("HealthcareAccessLog");
    const healthcareAccessLog = await HealthcareAccessLog.deploy();

    await healthcareAccessLog.waitForDeployment();
    const address = healthcareAccessLog.target;

    console.log(`HealthcareAccessLog deployed to ${address}`);

    // Save address to backend
    const backendDir = path.join(__dirname, "../../backend");
    if (!fs.existsSync(backendDir)) {
        fs.mkdirSync(backendDir);
    }
    fs.writeFileSync(path.join(backendDir, "contract_address.txt"), address);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
