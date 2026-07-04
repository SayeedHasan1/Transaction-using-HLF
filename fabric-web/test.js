const { getContract } = require('./connection/fabric');

async function main() {
    let gateway;

    try {
        console.log("Connecting to Hyperledger Fabric...");

        const connection = await getContract();

        gateway = connection.gateway;
        const contract = connection.contract;

        console.log("Connected successfully!");

        console.log("\nFetching all assets...\n");

        const result = await contract.evaluateTransaction("GetAllAssets");

        const json = Buffer.from(result).toString("utf8");

        const assets = JSON.parse(json);

        console.table(assets);

        console.log("\nTotal Assets:", assets.length);
    } catch (error) {
        console.error("\nError:");
        console.error(error);
    } finally {
        if (gateway) {
            gateway.close();
        }
    }
}

main();
