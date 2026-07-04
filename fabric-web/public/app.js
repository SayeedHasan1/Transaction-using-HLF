const tableBody = document.querySelector("#assetTable tbody");
const message = document.getElementById("message");

async function loadAssets() {

    const response = await fetch("/api/assets");

    const assets = await response.json();

    tableBody.innerHTML = "";

    assets.forEach(asset => {

        tableBody.innerHTML += `
        <tr>
            <td>${asset.ID}</td>
            <td>${asset.owner}</td>
            <td>$${asset.appraisedValue}</td>
            <td>
                <button onclick="deleteAsset('${asset.ID}')">
                    Delete
                </button>
            </td>
        </tr>
        `;

    });

}

document
.getElementById("refreshBtn")
.addEventListener("click", loadAssets);


document
.getElementById("createForm")
.addEventListener("submit", async (e) => {

    e.preventDefault();

    const asset = {
        id: document.getElementById("id").value,
        owner: document.getElementById("owner").value,
        color: "blue",
        size: 10,
        value: document.getElementById("value").value
    };
    
    try{
        const response = await fetch("/api/assets", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(asset)
    });

    const result = await response.json();

    message.innerText = result.message || result.error;

    if (response.ok) {
        document.getElementById("createForm").reset();
        loadAssets();
    }
}catch(err){
    message.innerText = "Cannot connect to server.";
}

    

});

document
.getElementById("transferForm")
.addEventListener("submit", async (e) => {

    e.preventDefault();

    const body = {
        id: document.getElementById("transferID").value,
        newOwner: document.getElementById("newOwner").value
    };

    try{
        const response = await fetch("/api/assets/transfer", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    const result = await response.json();

    message.innerText = result.message || result.error;

    if (response.ok) {
        document.getElementById("transferForm").reset();
        loadAssets();
    }
}catch(err){
    message.innerText = "Can't connect to sever."
}

});

async function deleteAsset(id) {

    const confirmDelete = confirm(
        `Delete asset "${id}"?`
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(`/api/assets/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        message.innerText = result.message || result.error;

        if (response.ok) {
            await loadAssets();
        }

    } catch (err) {

        message.innerText = "Unable to delete asset.";

    }

}

const historyBody =
document.querySelector("#historyTable tbody");

document
.getElementById("historyForm")
.addEventListener("submit", async (e) => {

    e.preventDefault();

    const id =
    document.getElementById("historyID").value;

    const response =
    await fetch(`/api/assets/history/${id}`);

    const history =
    await response.json();

    historyBody.innerHTML = "";

    history.forEach(record => {

        historyBody.innerHTML += `
        <tr>
            <td>${record.TxId.substring(0,15)}...</td>
            <td>${record.Value ? record.Value.owner : "-"}</td>
            <td>${record.Value ? record.Value.appraisedValue : "-"}</td>
            <td>${record.IsDelete}</td>
        </tr>
        `;

    });

});

loadAssets();
