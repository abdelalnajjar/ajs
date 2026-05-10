const { tokenize } = require("./lexer");
const fs = require("fs");

const input = fs.readFileSync("test.ajs", "utf-8");
const tokens = tokenize(input);

console.log("-------- TOKENS --------")
console.log(tokens);
console.log("------------------------")


// parsing 

console.log("parsing...")


let token_index;
function parser(tokens) {
    let ast = [];
    token_index = 0;

    while (token_index < tokens.length) {
        const type = peek().type;
        
        if (type === "ACCOUNT") ast.push(parseAccount());
        else if (type === "BUY") ast.push(parseBuy());
        else if (type === "SELL") ast.push(parseSell());
        else if (type === "PRINT") ast.push(parsePrint());
        else if (type === "MONITOR") ast.push(parseMonitor());
        else if (type === "IDENTIFIER") ast.push(parseAssignment());
        else throw new Error("Unknown statement");
    }

    return ast;
}


// account "data.js"
function parseAccount() {
    consume("ACCOUNT");
    const file = consume("STRING").value;
    return {
        type: "AccountCommand",
        file
    }
}

// buy $1000 TSLA at $300
function parseBuy(){
    consume("BUY");
    const amount = consume("NUMBER").value;
    const ticker = consume("IDENTIFIER").value;
    consume("AT");
    const price = consume("NUMBER").value;
    return{
        type: "BuyCommand",
        amount,
        ticker,
        price,
    }
}

// sell $1000 TSLA at $500
function parseSell(){
    consume("SELL");
    const amount = consume("NUMBER").value;
    const ticker = consume("IDENTIFIER").value;
    consume("AT");
    const price = consume("NUMBER").value;
    return{
        type: "SellCommand",
        amount,
        ticker,
        price,
    }
}


//print balance
function parsePrint(){
    consume("PRINT");
    const variable  = consume("IDENTIFIER").value;
    return{
        type: "PrintCommand",
        variable

    }
}

//monitor TSLA
function parseMonitor(){
    consume("MONITOR");
    const ticker  = consume("IDENTIFIER").value;
    return{
        type: "MonitorCommand",
        ticker
    }
}




// Balance is $1000
function parseAssignment() {
    const varName  = consume("IDENTIFIER").value;
    consume("IS")
    let value;
    
    //Accept NUMBER OR STRING
    if(peek().type === "NUMBER"){
        value  = consume("NUMBER").value;
    }
    else if(peek().type === "STRING"){
        value  = consume("STRING").value;
    }
    else {
        throw new Error("parseAssignment: Expected NUMBER or STRING");
    }
    
    return{
        type: "AssignmentCommand",
        varName,
        value
    }

}



//helper functions

// consume() → check + move forward
function consume(type){
    if(tokens[token_index].type !==type){
        throw new Error("Wrong syntax");
    }
    return tokens[token_index++];

}


// peek() → look at current token
function peek(){
    return tokens[token_index];
}

// console.log("\nParser Result:");
// console.log(parser(tokens));

module.exports = { parser };
