const axios = require("axios");

const createAiClient = (baseUrl) => {
  const client = axios.create({
    baseURL: baseUrl,
    timeout: 30000
  });

  const indexDocuments = async (documents) => {
    const response = await client.post("/index", { documents });
    return response.data;
  };

  const search = async (query, topK) => {
    const response = await client.post("/search", { query, top_k: topK });
    return response.data;
  };

  return { indexDocuments, search };
};

module.exports = createAiClient;
