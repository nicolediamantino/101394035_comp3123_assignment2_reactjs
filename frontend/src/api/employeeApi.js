import api from "./axios";

export const getEmployees = () => {
  return api.get("/emp/employees");
};

export const getEmployee = (id) => {
  return api.get(`/emp/employees/${id}`);
};

export const createEmployee = (data) => {
  return api.post("/emp/employees", data);
};

export const updateEmployee = (id, data) => {
  return api.put(`/emp/employees/${id}`, data);
};

export const deleteEmployee = (id) => {
  return api.delete("/emp/employees", {
    params: { eid: id },
  });
};

export const searchEmployees = (filters) => {
  return api.get("/emp/employees/search", {
    params: filters,
  });
};