import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
});

export const fetchNotionItems = async () => {
  try {
    const response = await axios.get(`${api.defaults.baseURL}integrations/notion/items/`);
    return response.data.items;
  } catch (err) {
    console.error("Error fetching Notion items:", err);
    return [];
  }
};

export default api;
