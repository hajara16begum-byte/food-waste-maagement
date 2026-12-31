
const API_URL = "http://127.0.0.1:8001";

// ADD FOOD
async function addFood() {
    const name = document.getElementById("foodName").value.trim();
    const quantity = document.getElementById("quantity").value;
    const expiry = document.getElementById("expiryDate").value;

    if (!name || !quantity || !expiry) {
        alert("Please fill all fields!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/foods`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                quantity: Number(quantity),
                expiry: expiry
            })
        });

        if (!response.ok) {
            throw new Error("Unable to add food");
        }

        alert("Food added successfully!");

        document.getElementById("foodName").value = "";
        document.getElementById("quantity").value = "";
        document.getElementById("expiryDate").value = "";

        await loadFoods();

    } catch (error) {
        alert("Backend connection failed!");
        console.error(error);
    }
}

// LOAD FOOD ITEMS

async function loadFoods() {
    try {
        const response = await fetch(`${API_URL}/foods`);

        if (!response.ok) {
            throw new Error("Unable to load foods");
        }

        const foods = await response.json();

        const list = document.getElementById("foodItems");
        const expiringList = document.getElementById("expiringItems");
        const expiredList = document.getElementById("expiredItems");

        list.innerHTML = "";
        expiringList.innerHTML = "";
        expiredList.innerHTML = "";

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let expiredCount = 0;
        let alertCount = 0;

        foods.forEach(food => {
            const li = document.createElement("li");

            const expiryDate = new Date(food.expiry + "T00:00:00");

            const daysLeft = Math.round(
                (expiryDate - today) / (1000 * 60 * 60 * 24)
            );

            let status;

            if (daysLeft < 0) {
                status = "❌ Expired";
                expiredCount++;
            } else if (daysLeft <= 7) {
                status = "⚠️ Expiring Soon";
                alertCount++;
            } else {
                status = "✅ Fresh";
            }

            li.textContent =
                `${food.name} - Quantity: ${food.quantity} - Expiry: ${food.expiry} - ${status}`;

            const button = document.createElement("button");
            button.textContent = "Delete";
            button.onclick = () => deleteFood(food.id);

            li.appendChild(button);
            list.appendChild(li);

            if (daysLeft < 0) {
                const item = document.createElement("li");
                item.textContent = food.name + " - Expired";
                expiredList.appendChild(item);
            } else if (daysLeft <= 7) {
                const item = document.createElement("li");
                item.textContent = food.name + " - Expiring soon";
                expiringList.appendChild(item);
            }
        });

        document.getElementById("total").textContent = foods.length;
        document.getElementById("expiredCount").textContent = expiredCount;
        document.getElementById("alertCount").textContent = alertCount;

    } catch (error) {
        console.error("Loading error:", error);
    }
}

// DELETE FOOD
async function deleteFood(id) {
    try {
        const response = await fetch(`${API_URL}/foods/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        alert("Food deleted successfully!");
        await loadFoods();

    } catch (error) {
        alert("Unable to delete food.");
        console.error(error);
    }
}

// LOAD FOOD WHEN WEBSITE OPENS
loadFoods();
