const express = require('express');
const router = express.Router();

const { getContract } = require('../connection/fabric');

/*
GET ALL ASSETS
*/
router.get('/', async (req, res) => {
    let gateway;

    try {
        const connection = await getContract();
        gateway = connection.gateway;
        const contract = connection.contract;

        const result = await contract.evaluateTransaction('GetAllAssets');

        const assets = JSON.parse(Buffer.from(result).toString());

        res.status(200).json(assets);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    } finally {
        if (gateway) gateway.close();
    }
});


/*
GET ONE ASSET
*/
router.get('/:id', async (req, res) => {

    let gateway;

    try {

        const connection = await getContract();
        gateway = connection.gateway;
        const contract = connection.contract;

        const result = await contract.evaluateTransaction(
            'ReadAsset',
            req.params.id
        );

        const asset = JSON.parse(Buffer.from(result).toString());

        res.json(asset);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });

    } finally {

        if (gateway) gateway.close();

    }

});


/*
CREATE ASSET
*/
router.post('/', async (req, res) => {

    let gateway;

    try {

        const {
            id,
            color,
            size,
            owner,
            value
        } = req.body;

        const connection = await getContract();
        gateway = connection.gateway;

        const contract = connection.contract;
        console.log(req.body);
        console.log(typeof id);
        console.log(typeof color);
        console.log(typeof size);
        console.log(typeof owner);
        console.log(typeof value);

        await contract.submitTransaction(
            'CreateAsset',
            String(id),
            String(color),
            String(size),
            String(owner),
            String(value)
         );

        res.json({
            message: 'Asset created successfully'
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });

    } finally {

        if (gateway) gateway.close();

    }

});


/*
TRANSFER ASSET
*/
router.put('/transfer', async (req, res) => {

    let gateway;

    try {

        const {
            id,
            newOwner
        } = req.body;

        const connection = await getContract();

        gateway = connection.gateway;

        const contract = connection.contract;

        await contract.submitTransaction(
            'TransferAsset',
            id,
            newOwner
        );

        res.json({
            message: 'Ownership transferred successfully'
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });

    } finally {

        if (gateway) gateway.close();

    }

});


/*
DELETE ASSET
*/
router.delete('/:id', async (req, res) => {

    let gateway;

    try {

        const connection = await getContract();

        gateway = connection.gateway;

        const contract = connection.contract;

        await contract.submitTransaction(
            'DeleteAsset',
            req.params.id
        );

        res.json({
            message: 'Asset deleted successfully'
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });

    } finally {

        if (gateway) gateway.close();

    }

});
/*
HISTORY OF ASSET
*/
router.get('/history/:id', async (req, res) => {

    let gateway;

    try {

        const connection = await getContract();
        gateway = connection.gateway;
        const contract = connection.contract;

        const result = await contract.evaluateTransaction(
            'GetAssetHistory',
            req.params.id
        );

        const history = JSON.parse(
        Buffer.from(result).toString('utf8'));

res.json(history);

    } catch (err) {

        console.error(err);
        res.status(500).json({
            error: err.message
        });

    } finally {

        if (gateway) gateway.close();

    }

});

module.exports = router;
