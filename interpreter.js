const { tokenize } = require("./lexer");
const { parser } = require("./parser");
const fs = require("fs");

const input = fs.readFileSync("test.ajs", "utf-8");

const tokens = tokenize(input);   // step 1: tokenize the input
const ast = parser(tokens);       // step 2: make the ask from the parser

console.log("my ast: ")
console.log(ast)



// stocks prices
let prices = { TSLA: 300 };

setInterval(() => {
  // random change
  prices.TSLA += (Math.random() - 0.5) * 10;
}, 1000);




// obejct to hold our variabls
let variables = {};
//user balance
let balance = 0;
//user holdings
let holdings = {};

//used to show the active rules
let activeRules = {
  buy: 0,
  sell: 0,
  monitor: 0
};


//AST traversal
for (let node of ast) {
  if (node.type === "AccountCommand") handleAccount(node);
  else if (node.type === "AssignmentCommand") handleAssignment(node);
  else if (node.type === "PrintCommand") handlePrint(node);
  else if (node.type === "MonitorCommand") handleMonitor(node);
  else if (node.type === "BuyCommand") handleBuy(node);
  else if (node.type === "SellCommand") handleSell(node);
}


//handler functions 

function handleAccount(node) {
  const data = JSON.parse(fs.readFileSync(node.file, "utf-8"));

  if (data.balance !== undefined) {
    balance = data.balance;
  }

  if (data.holdings !== undefined) {
    holdings = data.holdings;
  }
}

function handleAssignment(node) {
  if (node.varName === "balance") {
    balance = node.value;
  } else {
    variables[node.varName] = node.value;
  }
}

function handlePrint(node) {
  if (node.variable === "balance") {
    console.log(balance);
  } else if (node.variable === "holdings") {
    console.log(holdings);
  } else if (variables.hasOwnProperty(node.variable)) {
    console.log(variables[node.variable]);
  } else {
    console.error(`No variable named "${node.variable}"`);
  }
}

function handleMonitor(node) {
  const ticker = node.ticker;

  if (!prices.hasOwnProperty(ticker)) {
    console.error(`Unknown ticker "${ticker}"`);
    return;
  }

  activeRules.monitor++;

  setInterval(() => {
    prices[ticker] += (Math.random() - 0.5) * 10;
    console.log(`${ticker}: $${prices[ticker].toFixed(2)}`);
  }, 5000);
}



function handleBuy(node) {
  const ticker = node.ticker;
  const amount = node.amount;
  const targetPrice = node.price;

  if (!prices.hasOwnProperty(ticker)) {
    console.error(`Unknown ticker "${ticker}"`);
    return;
  }
  activeRules.buy++;

  const intervalId = setInterval(() => {
    const currentPrice = prices[ticker];
    if (balance < amount) {
        console.log(`Cannot buy ${ticker}: balance $${balance} < required $${amount}. Waiting...`);
    }
    if (currentPrice <= targetPrice && balance >= amount) {
        const shares = amount / currentPrice;

        balance -= amount;
        holdings[ticker] = (holdings[ticker] || 0) + shares;

        console.log(`Bought ${shares.toFixed(2)} shares of ${ticker} at $${currentPrice.toFixed(2)}`);
        activeRules.buy--;
        
        fs.writeFileSync(
        "data.json",
        JSON.stringify({ balance, holdings }, null, 2)
        );


        clearInterval(intervalId); // stop after successful buy
    }
  }, 5000);
}


function handleSell(node) {
  const ticker = node.ticker;
  const amount = node.amount;
  const targetPrice = node.price;

  if (!prices.hasOwnProperty(ticker)) {
    console.error(`Unknown ticker "${ticker}"`);
    return;
  }

  activeRules.sell++;

  const intervalId = setInterval(() => {
    const currentPrice = prices[ticker];
    const ownedShares = holdings[ticker] || 0;

    const sharesToSell = amount / currentPrice;

    if (currentPrice >= targetPrice && ownedShares >= sharesToSell) {
      holdings[ticker] -= sharesToSell;
      balance += amount;

      console.log(`Sold ${sharesToSell.toFixed(2)} shares of ${ticker} at $${currentPrice.toFixed(2)}`);

      activeRules.sell--;

      fs.writeFileSync(
        "data.json",
        JSON.stringify({ balance, holdings }, null, 2)
      );

      clearInterval(intervalId);
    }
  }, 5000);
}

console.log(variables);
console.log(holdings);
console.log(`balance is: ${balance}`);
setInterval(() => {
  console.log("Active rules:", activeRules);
}, 3000);