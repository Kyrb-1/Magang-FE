import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import FormAlert from "../../Auth/components/FormAlert";
import PasswordField from "../../Auth/components/PasswordField";
import { clearSession } from "../../lib/session";
import { parseValidationError } from "../../lib/validationError";
import { hapusAkunPerusahaan } from "../api";

export default function DeleteAccountForm() {
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    setDeleteError("");

    if (!password) {
      setPasswordError("Kata sandi wajib diisi untuk menghapus akun.");
      return;
    }

    setPasswordError("");
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError("");

    try {
      const payload = await hapusAkunPerusahaan(password);
      clearSession();
      navigate("/masuk", {
        replace: true,
        state: { notice: payload?.message ?? "Akun perusahaan berhasil dihapus secara permanen." },
      });
    } catch (error) {
      const parsed = parseValidationError(error);
      const passwordMessage = parsed.fields.password;

      if (passwordMessage) {
        setPasswordError(passwordMessage);
        setConfirmOpen(false);
      } else {
        setDeleteError(parsed.message);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <p className="text-[12.5px] leading-relaxed text-moss">
          Penghapusan akun bersifat permanen. Masukkan kata sandi untuk melanjutkan. Akun dengan
          lowongan yang masih tersimpan tidak dapat dihapus.
        </p>

        <PasswordField
          id="perusahaan-delete-password"
          label="Kata sandi"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi akun"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setPasswordError("");
          }}
          error={passwordError}
        />

        <FormAlert>{deleteError}</FormAlert>

        <button
          type="submit"
          disabled={deleting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {deleting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="size-4" aria-hidden="true" />
          )}
          {deleting ? "Menghapus..." : "Hapus akun perusahaan"}
        </button>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus akun perusahaan secara permanen?"
        description="Profil, akun login, dan sesi aktif akan dihapus. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus akun"
        pendingLabel="Menghapus..."
        pending={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) {
            setConfirmOpen(false);
            setDeleteError("");
          }
        }}
      />
    </>
  );
}
