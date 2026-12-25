import api from "../client";

export const getAdministrative = () =>
  api.get("/administratives/").then((r) => r.data);
export const createAdministrative = (data) =>
  api.post("/administratives/", data).then((r) => r.data);
export const updateAdministrative = (id, data) =>
  api.put(`/administratives/${id}`, data).then((r) => r.data);
export const deleteAdministrative = (id) =>
  api.delete(`/administratives/${id}`);
