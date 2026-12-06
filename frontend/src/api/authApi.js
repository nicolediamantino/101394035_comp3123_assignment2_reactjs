import api from "./axios";

export const signup = (data) => {
  return api.post("/user/signup", data);
};

export const login = (data) => {
  return api.post("/user/login", data);
};