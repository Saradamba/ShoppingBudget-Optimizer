
// ==========================================
// SMART SHOPPING BUDGET OPTIMIZER
// ==========================================

let products = [];
let algorithmResults = {};

// Get HTML elements
const budgetInput = document.getElementById("budget");
const nameInput = document.getElementById("productName");
const priceInput = document.getElementById("productPrice");
const valueInput = document.getElementById("productValue");

const addButton = document.getElementById("addProduct");
const solveButton = document.getElementById("solveButton");

const productList = document.getElementById("productList");
const message = document.getElementById("message");
const result = document.getElementById("result");
const comparison = document.getElementById("comparison");

function invalidateResults() {
    algorithmResults = {};
    message.textContent = "";
    comparison.innerHTML = "";
    result.innerHTML = "<p>Update your budget or products, then compare the algorithms again.</p>";
    document.querySelectorAll(".algorithm-btn").forEach(button => {
        button.classList.remove("active");
    });
}

// ==========================================
// ADD PRODUCT
// ==========================================

addButton.addEventListener("click", function () {

    const name = nameInput.value.trim();
    const price = Number(priceInput.value);
    const value = Number(valueInput.value);

    if (name === "" || priceInput.value === "" || valueInput.value === "") {
        message.style.color = "red";
        message.textContent = "Please enter a valid product name, price and value.";
        return;
    }

    if (!Number.isSafeInteger(price) || price < 1 || price > 10000 ||
        !Number.isSafeInteger(value) || value < 1 || value > 1000000) {
        message.style.color = "red";
        message.textContent = "Price must be a whole number from ₹1 to ₹10,000, and value must be a whole number from 1 to 1,000,000.";
        return;
    }

    if (products.length >= 20) {
        message.style.color = "red";
        message.textContent = "Please use 20 or fewer products for this demonstration.";
        return;
    }

    if (products.some(product => product.name.toLowerCase() === name.toLowerCase())) {
        message.style.color = "red";
        message.textContent = "Product names must be unique so each selected item can be identified correctly.";
        return;
    }

    products.push({
        name: name,
        price: price,
        value: value
    });

    invalidateResults();
    message.style.color = "green";
    message.textContent = "Product added successfully!";

    nameInput.value = "";
    priceInput.value = "";
    valueInput.value = "";

    displayProducts();
});

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayProducts() {

    if (products.length === 0) {
        productList.innerHTML = "<h3>Product List</h3><p>No products added yet.</p>";
        return;
    }

    let html = "<h3>Product List</h3>";

    products.forEach((product, index) => {

        html += `
            <div class="product-card">
                <span>
                    <strong>${escapeHTML(product.name)}</strong>
                    - ₹${product.price}
                    | Value: ${product.value}
                </span>

                <button class="remove-btn" data-index="${index}">
                    Remove
                </button>
            </div>
        `;
    });

    productList.innerHTML = html;

    productList.querySelectorAll(".remove-btn").forEach(button => {
        button.addEventListener("click", function () {
            products.splice(Number(this.dataset.index), 1);
            invalidateResults();
            displayProducts();
        });
    });
}

// Safely display user-entered product names
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ==========================================
// BRUTE FORCE ALGORITHM
// ==========================================

function bruteForce(budget) {

    let bestValue = 0;
    let bestItems = [];
    let operations = 0;

    const n = products.length;

    for (let mask = 0; mask < (1 << n); mask++) {

        let totalPrice = 0;
        let totalValue = 0;
        let selected = [];

        for (let i = 0; i < n; i++) {

            operations++;

            if (mask & (1 << i)) {

                totalPrice += products[i].price;
                totalValue += products[i].value;

                selected.push(products[i].name);
            }
        }

        if (totalPrice <= budget && totalValue > bestValue) {

            bestValue = totalValue;
            bestItems = selected;
        }
    }

    return {
        name: "Brute Force",
        items: bestItems,
        value: bestValue,
        operations: operations,
        complexity: "O(n × 2ⁿ)",
        space: "O(n)"
    };
}

// ==========================================
// GREEDY ALGORITHM
// ==========================================

function greedy(budget) {

    let remaining = budget;
    let selected = [];
    let totalValue = 0;
    let operations = 0;

    const sorted = products.map((product, index) => ({
        ...product,
        originalIndex: index,
        ratio: product.value / product.price
    })).sort((a, b) => b.ratio - a.ratio);

    for (let product of sorted) {

        operations++;

        if (product.price <= remaining) {

            selected.push(product.name);
            remaining -= product.price;
            totalValue += product.value;
        }
    }

    return {
        name: "Greedy",
        items: selected,
        value: totalValue,
        operations: operations,
        complexity: "O(n log n)",
        space: "O(n)"
    };
}

// ==========================================
// DYNAMIC PROGRAMMING
// ==========================================

function dynamicProgramming(budget) {

    const n = products.length;

    const dp = Array.from(
        { length: n + 1 },
        () => Array(budget + 1).fill(0)
    );

    let operations = 0;

    for (let i = 1; i <= n; i++) {

        for (let w = 0; w <= budget; w++) {

            operations++;

            const product = products[i - 1];

            if (product.price <= w) {

                dp[i][w] = Math.max(
                    dp[i - 1][w],
                    product.value + dp[i - 1][w - product.price]
                );

            } else {

                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    let remaining = budget;
    let selected = [];

    for (let i = n; i > 0; i--) {

        if (dp[i][remaining] !== dp[i - 1][remaining]) {

            selected.push(products[i - 1].name);

            remaining -= products[i - 1].price;
        }
    }

    selected.reverse();

    return {
        name: "Dynamic Programming",
        items: selected,
        value: dp[n][budget],
        operations: operations,
        complexity: "O(n × B)",
        space: "O(n × B)"
    };
}

// ==========================================
// BACKTRACKING ALGORITHM
// ==========================================

function backtracking(budget) {

    let bestValue = 0;
    let bestItems = [];
    let operations = 0;

    function explore(index, currentPrice, currentValue, selected) {

        operations++;

        if (currentPrice > budget) {
            return;
        }

        if (currentValue > bestValue) {

            bestValue = currentValue;
            bestItems = [...selected];
        }

        if (index === products.length) {
            return;
        }

        // Include current product
        selected.push(products[index].name);

        explore(
            index + 1,
            currentPrice + products[index].price,
            currentValue + products[index].value,
            selected
        );

        // Exclude current product
        selected.pop();

        explore(
            index + 1,
            currentPrice,
            currentValue,
            selected
        );
    }

    explore(0, 0, 0, []);

    return {
        name: "Backtracking",
        items: bestItems,
        value: bestValue,
        operations: operations,
        complexity: "O(2ⁿ)",
        space: "O(n)"
    };
}

// ==========================================
// DISPLAY ALGORITHM RESULT
// ==========================================

function displayResult(algorithm) {

    const data = algorithmResults[algorithm];

    if (!data) return;

    const explanations = {

        brute: `
            <li>Generate every possible combination of products.</li>
            <li>Calculate the total price and value.</li>
            <li>Reject combinations exceeding the budget.</li>
            <li>Choose the valid combination with maximum value.</li>
        `,

        greedy: `
            <li>Calculate the value-to-price ratio for every product.</li>
            <li>Sort products from highest ratio to lowest ratio.</li>
            <li>Select each product if it fits the remaining budget.</li>
            <li>Calculate the total selected value.</li>
        `,

        dp: `
            <li>Create a table for products and possible budgets.</li>
            <li>For each product, check whether to include or exclude it.</li>
            <li>Store the maximum value for each budget.</li>
            <li>Trace the table to identify selected products.</li>
        `,

        backtracking: `
            <li>Start with an empty shopping selection.</li>
            <li>Explore including the current product.</li>
            <li>Explore excluding the current product.</li>
            <li>Stop exploring a branch if its price exceeds the budget.</li>
            <li>Keep the selection with the highest value.</li>
        `
    };

    const selected = data.items.length
        ? data.items.map(item => `<li>${escapeHTML(item)}</li>`).join("")
        : "<li>No products selected.</li>";

    const spent = products
        .filter(p => data.items.includes(p.name))
        .reduce((sum, p) => sum + p.price, 0);

    result.innerHTML = `
        <h3>${data.name} Algorithm</h3>

        <h4>How it works:</h4>
        <ol class="result-list">
            ${explanations[algorithm]}
        </ol>

        <h4>Time Complexity: ${data.complexity}</h4>
        <h4>Space Complexity: ${data.space}</h4>

        <h4>Selected Products:</h4>
        <ul class="result-list">
            ${selected}
        </ul>

        <p><strong>Total Budget:</strong> ₹${budgetInput.value}</p>
        <p><strong>Amount Spent:</strong> ₹${spent}</p>
        <p><strong>Remaining Budget:</strong> ₹${Number(budgetInput.value) - spent}</p>
        <p><strong>Total Product Value:</strong> ${data.value}</p>
        <p><strong>Operations Counted:</strong> ${data.operations}</p>
    `;
}

// ==========================================
// RUN ALL FOUR ALGORITHMS
// ==========================================

solveButton.addEventListener("click", function () {

    const budget = Number(budgetInput.value);

    if (budgetInput.value === "" ||
        !Number.isSafeInteger(budget) ||
        budget <= 0 ||
        budget > 10000) {

        message.style.color = "red";
        message.textContent = "Enter a whole-number budget between ₹1 and ₹10,000.";
        return;
    }

    if (products.length === 0) {

        message.style.color = "red";
        message.textContent = "Please add at least one product.";
        return;
    }

    message.style.color = "green";
    message.textContent = "All four algorithms executed successfully!";

    algorithmResults = {
        brute: bruteForce(budget),
        greedy: greedy(budget),
        dp: dynamicProgramming(budget),
        backtracking: backtracking(budget)
    };

    displayComparison();
    displayResult("dp");

    document.querySelectorAll(".algorithm-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.algorithm === "dp"
        );
    });
});

// ==========================================
// COMPARE ALL ALGORITHMS
// ==========================================

function displayComparison() {

    let html = `
        <h3>Algorithm Comparison</h3>

        <table class="comparison">
            <tr>
                <th>Algorithm</th>
                <th>Total Value</th>
                <th>Time Complexity</th>
            </tr>
    `;

    for (const key in algorithmResults) {

        const data = algorithmResults[key];

        html += `
            <tr>
                <td>${data.name}</td>
                <td>${data.value}</td>
                <td>${data.complexity}</td>
            </tr>
        `;
    }

    html += "</table>";

    comparison.innerHTML = html;
}

budgetInput.addEventListener("input", invalidateResults);

// ==========================================
// ALGORITHM BUTTONS
// ==========================================

document.querySelectorAll(".algorithm-btn").forEach(button => {

    button.addEventListener("click", function () {

        const algorithm = this.dataset.algorithm;

        if (Object.keys(algorithmResults).length === 0) {

            message.style.color = "red";
            message.textContent = "Please enter products and click Compare All Algorithms first.";
            return;
        }

        document.querySelectorAll(".algorithm-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        displayResult(algorithm);
    });
});