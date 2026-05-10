const fs = require("fs");


// Only run this code if I execute this file directly.
if (require.main === module) {
  const filename = process.argv[2]; // get file from terminal
  if (!filename) {
    console.error("Usage: node lexer.js <file.ajs>");
    process.exit(1);
  }
  const AJS_file = fs.readFileSync(filename, "utf-8");
  const tokens = tokenize(AJS_file);
  // console.log(tokens);
}

function tokenize(input) {
  const tokens = [];
    let word = "";


  for (let i = 0; i < input.length; i++) {
    let char = input[i];

    //STRING mode
    if(char ==='"'){
        
        i++; // move past first "
        let value = "";
        while (i < input.length && input[i] !== '"') {
        value += input[i];
        i++;
        }

        if (i >= input.length) {
        throw new Error("Unterminated string");
        }
        tokens.push({ type: "STRING", value });
        //continue prevents the same characters from being processed twice
        continue;

    }
    
    // NUMBER mode
    if(char ==='$'){
        i++; // move past  $
        let value = "";
        while (i < input.length && input[i] !== ' ' && input[i] !== '\n' && input[i] !== '\r') {
        value += input[i];
        i++;
        }
        tokens.push({ type: "NUMBER", value: Number(value) });
        continue;

    }

    if (char === " " || char === "\n" || char === "\r" ) {
        // check word here
        word = word.trim();
        handleWord(word,tokens)
        word = "";

    }else{
        word = word + char;
    }


    // detect stuff → then:
    // tokens.push({ type: "..." ,value:"..."});
  }
  handleWord(word,tokens)

  return tokens;
}


function handleWord(word, tokens) {
  if (!word) return;

  if (KEYWORDS[word]) {
    tokens.push({ type: KEYWORDS[word] });
  } else {
    tokens.push({ type: "IDENTIFIER", value: word });
  }
}

const KEYWORDS = {
  account: "ACCOUNT",
  print: "PRINT",
  buy: "BUY",
  sell: "SELL",
  is: "IS",
  monitor: "MONITOR",
  at: "AT"
};





module.exports = { tokenize };

// [
//   { type: "PRINT", value: "print" },
//   { type: "IDENTIFIER", value: "x" }
// ]
