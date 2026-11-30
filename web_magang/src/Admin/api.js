import api from "../lib/api";

export async function fetchProfile() {
  const { data } = await api.get("/user");
  return data.data;
}

