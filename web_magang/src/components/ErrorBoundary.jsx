import { Component } from "react";
import { CircleAlert, RotateCcw } from "lucide-react";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[RuangMagang] render error", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="grid min-h-screen place-items-center bg-cream px-4">
        <div className="w-full max-w-md rounded-[22px] border border-ink/10 bg-white/80 p-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-red-50 text-red-700">
            <CircleAlert className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-[18px] font-extrabold text-ink">Halaman gagal dimuat</h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-moss">
            Terjadi kesalahan saat menampilkan halaman ini. Muat ulang halaman untuk mencoba lagi.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-emerald-800"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Muat ulang
          </button>
        </div>
      </div>
    );
  }
}
