import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import PasswordField from "../../Auth/components/PasswordField";
import { clearSession } from "../../lib/session";
import { parseValidationError } from "../../lib/validationError";
import { hapusAkunPerusahaan } from "../api";

export default function DeleteAccountForm() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const resetState = () => {
    setPassword("");
    setPasswordError("");
    setDeleteError("");
  };

  const openDialog = () => {
    resetState();
    setOpen(true);
  };

  const closeDialog = () => {
    if (deleting) return;

    setOpen(false);
    resetState();
  };

  const handleDelete = async () => {
    if (!password) {
      setPasswordError("Kata sandi wajib diisi.");
      return;
    }

    setPasswordError("");
    setDeleteError("");
    setDeleting(true);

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
      } else {
        setDeleteError(parsed.message);
      }

      setDeleting(false);
    }
  };

  return (
    <>
      <section className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-red-600/10 text-red-800 ring-1 ring-red-600/15">
            <Trash2 className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-extrabold tracking-tight text-red-900">
              Hapus akun perusahaan
            </h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-moss">
              Tindakan permanen. Akun yang masih memiliki lowongan tidak dapat dihapus.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openDialog}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-red-800 px-5 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-red-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700/40"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          Hapus akun
        </button>
      </section>

      <ConfirmDialog
        open={open}
        title="Hapus akun perusahaan?"
        description="Seluruh data perusahaan dan akses login akan dihapus. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus akun"
        pendingLabel="Menghapus..."
        pending={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={closeDialog}
      >
        <PasswordField
          id="perusahaan-delete-password"
          label="Kata sandi"
          autoComplete="current-password"
          autoFocus
          placeholder="Masukkan kata sandi"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setPasswordError("");
          }}
          error={passwordError}
        />
      </ConfirmDialog>
    </>
  );
}
