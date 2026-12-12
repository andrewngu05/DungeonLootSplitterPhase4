//This is the key that is used to save, get and remove the saved state in the localStorage
const STORAGE_KEY = "lootSplitterState";


const SERVER_URL = "https://goldtop.hopto.org";
const STUDENT_ID = "andrewNguyen";

//Array to store the loot
let loot = [];
let partySize = 1;

//declared variables at the top

let input = "";
let value = 0;
let quantity = 1;

//Variables that are from html
const partyInput = document.getElementById("partySize");
const nameInput = document.getElementById("lootName");
const valueInput = document.getElementById("lootValue");
const quantityInput = document.getElementById("lootQuantity");
const addButton = document.getElementById("addLootButton");
const splitButton = document.getElementById("splitLootButton");
const partyMessage = document.getElementById("partyMessage");
const lootMessage = document.getElementById("lootMessage");
const noLootMessage = document.getElementById("noLootMessage");
const lootTable = document.getElementById("lootTable");
const lootRows = document.getElementById("lootRows");
const totalRow = document.getElementById("totalRow");
const totalLoot = document.getElementById("totalLoot");
const splitResults = document.getElementById("splitResults");
const splitTotal = document.getElementById("splitTotal");
const perMember = document.getElementById("perMember");
const resetButton = document.getElementById("resetAllButton");
const syncButton = document.getElementById("syncButton");
const loadButton = document.getElementById("loadButton");
const serverMessage = document.getElementById("serverMessage");


//using function to ensure that the code runs when ever the add button is pressed
function addLoot(event){

    //stops page from reloading
    event.preventDefault();

    //reads the loots name and value
    input = nameInput.value.trim();
    value = Number(valueInput.value);
    quantity = Number(quantityInput.value);

    //checks that name and values will work
    if(input === ""){
        lootMessage.textContent = "Please enter a loot name.";

    }else if(valueInput.value === "" || !Number.isFinite(value)){
        lootMessage.textContent = "Loot value must be a valid number.";

    }else if(value < 0){
        lootMessage.textContent = "Loot value cannot be negative.";

    }else if(quantityInput.value === "" || !Number.isInteger(quantity) || quantity < 1){
        lootMessage.textContent = "Quantity must be a whole number of at least 1.";
    
    }else{
        //this makes it so that once the input is accepted the old messages will go away
        lootMessage.textContent = "";

        //Creates a object for the loot to enter into the array
        const item = {name: input, value: value, quantity: quantity};
        loot.push(item);

        //Save first then update because of change
        saveState();

        //Clear the form and brings cursor back to the box
        nameInput.value = "";
        valueInput.value = "";
        quantityInput.value = "1";
        nameInput.focus();

        updateUI();
    }
}

//This removes the chosen item from the array then refreshes the new page
function removeLoot(index){
    loot.splice(index, 1);

    saveState();

    updateUI();
}

//The function will refresh the page (the loot array and party size)
//The total and rendering will now be done in this function
function updateUI(){

    //This calculates the totals
    let totalValue = 0;

    for(let i = 0; i < loot.length; i++){
        totalValue = totalValue + loot[i].value * loot[i].quantity;
    }

    //Render the loot list starting with old items first and then adding new ones
    lootRows.textContent = "";

    for(let i = 0; i < loot.length; i++){
        const row = document.createElement("div");
        row.className = "loot-row";

        const nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.textContent = loot[i].name;

        const valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.textContent = loot[i].value.toFixed(2);

        const quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.textContent = loot[i].quantity;

        const actionCell = document.createElement("div");
        actionCell.className = "loot-cell loot-actions";

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", function(){
            removeLoot(i);
        });

        actionCell.appendChild(removeButton);

        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);

        lootRows.appendChild(row);
    }

    //This calculates the loot split if the party size is a whole number of at least 1
    const partyCount = Number(partyInput.value);
    let partyValid = false;
    let share = 0;

    if(partyInput.value !== "" && Number.isInteger(partyCount) && partyCount >= 1){
        partyValid = true;
        share = totalValue / partyCount;
    }

    totalLoot.textContent = totalValue.toFixed(2);
    splitTotal.textContent = totalValue.toFixed(2);
    perMember.textContent = share.toFixed(2);

    //Checks to see if there is loot to split and if there is a valid number of party members
    if(loot.length === 0 || !partyValid){
        splitButton.disabled = true;

    }else{
        splitButton.disabled = false;
    }

    //show results
    if(loot.length === 0){
        noLootMessage.classList.remove("hidden");
        lootTable.classList.add("hidden");
        totalRow.classList.add("hidden");

    }else{
        noLootMessage.classList.add("hidden");
        lootTable.classList.remove("hidden");
        totalRow.classList.remove("hidden");
    }

    //This will split the results when parameters are met
    if(loot.length > 0 && partyValid){
        splitResults.classList.remove("hidden");

    }else{
        splitResults.classList.add("hidden");
    }

    //Message to user why the loot split is off if the party size is a problem
    if(partyValid){
        partyMessage.textContent = "";

    }else if(partyInput.value !== ""){
        partyMessage.textContent = "Party size must be a whole number of at least 1.";

    }else if(loot.length > 0){
        partyMessage.textContent = "Enter the number of party members to split the loot.";

    }else{
        partyMessage.textContent = "";
    }
}

//Saves the state as an object with one key
function saveState(){
    const state = {loot: loot, partySize: partySize};

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function isValidLootItem(item){
    return typeof item === "object" && item !== null && typeof item.name === "string" && item.name.trim() !== "" && 
    typeof item.value === "number" && Number.isFinite(item.value) && item.value >= 0 && Number.isInteger(item.quantity) &&
    item.quantity >= 1;
}

function restoreState(){
    const saved = localStorage.getItem(STORAGE_KEY);

    if(saved !== null){

        //If the data saved is bad the defaults will stay the same
        try{
            const parsed = JSON.parse(saved);

            if(typeof parsed === "object" && parsed !== null && Array.isArray(parsed.loot)){

                //This will check the saved items and keep what ever is valid
                for(let i = 0; i < parsed.loot.length; i++){
                    const item = parsed.loot[i];

                    if(isValidLootItem(item)){
                        loot.push({name: item.name, value: item.value, quantity: item.quantity});
                    }
                }

                //If the saved party size is no good then it will stay the same
                if(Number.isInteger(parsed.partySize) && parsed.partySize >= 1){
                    partySize = parsed.partySize;
                }
            }
        }catch(error){

        }
    }

    partyInput.value = partySize;
}

function changePartySize(){
    const newSize = Number(partyInput.value);

    if(partyInput.value !== "" && Number.isInteger(newSize) && newSize >= 1){
        partySize = newSize;
        saveState();
    }

    updateUI();
}

//This function will clear the memory, and restore the default values and removes the saved items
function resetAll(){
    loot = [];
    partySize = 1;
    partyInput.value = partySize;
    lootMessage.textContent = "";

    localStorage.removeItem(STORAGE_KEY);

    updateUI();
}

//This will show a message right under the server buttons
function showServerMessage(text, isSuccess){
    serverMessage.textContent = text;

    if(isSuccess){
        serverMessage.classList.add("success");

    }else{
        serverMessage.classList.remove("success");
    }
}

//This will send the state to the server and keep it unchanged
function syncToServer(){
    const payload = {
        studentId: STUDENT_ID,
        state: {
            loot: loot, 
            partySize: partySize
        }
    };

    fetch(SERVER_URL + "/save/" + STUDENT_ID, {
        method: "POST", 
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(function(response){
        //making sure that only 200 and 304 are accepted
        if(response.status !== 200 && response.status !== 304){
            throw new Error("Server responded with status " + response.status);
        }
        return response.json();
    })
    .then(function(data){
        //Success message only comes up if the server states that it saved
        if(typeof data === "object" && data !== null && data.status === "saved" && data.studentId === STUDENT_ID){
            showServerMessage("Success: your state was saved to the server.", true);

        }else{
            showServerMessage("Error: the server sent back an unexpected response.", false);
        }
    })
    .catch(function(error){
        showServerMessage("Error: could not sync to the server.", false);
    });
}

function loadFromServer(){
    fetch(SERVER_URL + "/load/" + STUDENT_ID)
    .then(function(response){
        if(response.status !== 200 && response.status !== 304){
            throw new Error("Server responded with status " + response.status);
        }
        return response.json();
    })
    .then(function(data){
        if(typeof data !== "object" || data === null || data.studentId !== STUDENT_ID){
            showServerMessage("Error: the server sent back invalid data.", false);

        }else if(data.status === "empty"){
            showServerMessage("The server has no saved data yet. Your current state was not changed.", false);

        }else if(data.status === "loaded"){
            const state = data.state;
            let valid = typeof state === "object" && state !== null && Array.isArray(state.loot) && Number.isInteger(state.partySize) && state.partySize >= 1;

            //Checking every loot item before it is assigned to the state
            if(valid){
                for(let i = 0; i < state.loot.length; i++){
                    if(!isValidLootItem(state.loot[i])){
                        valid = false;
                    }
                }
            }

            if(valid){
                //creates a new array for loot from the items checked
                const newLoot = [];
                for(let i = 0; i < state.loot.length; i++){
                    newLoot.push({name: state.loot[i].name, value: state.loot[i].value, quantity: state.loot[i].quantity});
                }

                loot = newLoot;
                partySize = state.partySize;
                partyInput.value = partySize;

                saveState();
                updateUI();
                showServerMessage("Success: your state was loaded from the server.", true);

            }else{
                showServerMessage("Error: the server data was invalid, so your current state was not changed.", false);
            }

        }else{
            showServerMessage("Error: the server sent back invalid data.", false);
        }
    })
    .catch(function(error){
        showServerMessage("Error: could not load from the server.", false);
    });
}


//This will check to see when the button is clicked and will run the buttons program
addButton.addEventListener("click", addLoot);
splitButton.addEventListener("click", updateUI);
partyInput.addEventListener("input", changePartySize);
resetButton.addEventListener("click", resetAll);
syncButton.addEventListener("click", syncToServer);
loadButton.addEventListener("click", loadFromServer);

//Restores the save, and then draws the page again
restoreState();
updateUI();