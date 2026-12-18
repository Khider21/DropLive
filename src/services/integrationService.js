const axios = require("axios");

async function getRandomQuote() {
  const response = await axios.get("https://dummyjson.com/quotes/random", {
    timeout: 5000,
  });

  return {
    quote: response.data.quote,
    author: response.data.author,
  };
}

module.exports = { getRandomQuote };
