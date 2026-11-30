import api from "../../lib/api";

const ENDPOINT = "/admin";

export async function getProfilAdmin() {
  const { data } = await api.get(`${ENDPOINT}/profil`);

  return data.data;
}

export async function ubahEmailAdmin(values) {
  const { data } = await api.put(`${ENDPOINT}/ganti-email`, {
    email: values.email.trim(),
    password: values.password,
  });

  return data;
}

export async function ubahPasswordAdmin(values) {
  const { data } = await api.put(`${ENDPOINT}/ganti-password`, {
    current_password: values.currentPassword,
    new_password: values.newPassword,
    new_password_confirmation: values.confirmPassword,
  });

  return data;
}
