const grpc = require('@grpc/grpc-js');
const {
    connect,
    signers,
    hash,
} = require('@hyperledger/fabric-gateway');

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const channelName = 'mychannel';
const chaincodeName = 'basic';
const mspId = 'Org1MSP';

// Project root (fabric-web)
const ROOT = path.resolve(__dirname, '..');

// Test network directory
const TEST_NETWORK = path.resolve(ROOT, '../test-network');

// Paths
const certPath = path.join(
    TEST_NETWORK,
    'organizations',
    'peerOrganizations',
    'org1.example.com',
    'users',
    'Admin@org1.example.com',
    'msp',
    'signcerts',
    'Admin@org1.example.com-cert.pem'
);

const keyPath = path.join(
    TEST_NETWORK,
    'organizations',
    'peerOrganizations',
    'org1.example.com',
    'users',
    'Admin@org1.example.com',
    'msp',
    'keystore',
    'priv_sk'
);

const tlsCertPath = path.join(
    TEST_NETWORK,
    'organizations',
    'peerOrganizations',
    'org1.example.com',
    'peers',
    'peer0.org1.example.com',
    'tls',
    'ca.crt'
);

const peerEndpoint = 'localhost:7051';
const peerHostAlias = 'peer0.org1.example.com';

async function getContract() {

    // TLS certificate
    const tlsRootCert = fs.readFileSync(tlsCertPath);

    const tlsCredentials = grpc.credentials.createSsl(tlsRootCert);

    const client = new grpc.Client(
        peerEndpoint,
        tlsCredentials,
        {
            'grpc.ssl_target_name_override': peerHostAlias,
        }
    );

    // Identity certificate
    const credentials = fs.readFileSync(certPath);

    const identity = {
        mspId,
        credentials,
    };

    // Private key
    const privateKeyPem = fs.readFileSync(keyPath);

    const privateKey = crypto.createPrivateKey(privateKeyPem);

    const signer = signers.newPrivateKeySigner(privateKey);

    // Gateway
    const gateway = connect({
        client,
        identity,
        signer,
        hash: hash.sha256,
    });

    const network = gateway.getNetwork(channelName);

    const contract = network.getContract(chaincodeName);

    return {
        gateway,
        contract,
    };
}

module.exports = {
    getContract,
};
