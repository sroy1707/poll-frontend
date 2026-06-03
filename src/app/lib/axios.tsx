import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:3001", // your NestJS backend URL
});

export default instance;
