"use client";

interface HeaderProps {
  phone: string | null;
  onDisconnect: () => void;
}

export default function Header({ phone, onDisconnect }: HeaderProps) {
  function handleDisconnect() {
    if (window.confirm("¿Desconectar la sesión de WhatsApp? Deberás escanear el QR nuevamente.")) {
      onDisconnect();
    }
  }

  return (
    <header className="bg-green-600 text-white px-6 py-3 flex items-center justify-between shadow">
      <div className="flex items-center gap-3">
        <div className="w-3 h-3 bg-green-300 rounded-full animate-pulse" />
        <span className="font-semibold text-lg">WhatsApp Agent</span>
        {phone && (
          <span className="text-green-200 text-sm ml-2">{phone}</span>
        )}
      </div>
      <button
        onClick={handleDisconnect}
        className="bg-green-700 hover:bg-green-800 text-white text-sm px-4 py-1.5 rounded-lg transition-colors"
      >
        Desconectar
      </button>
    </header>
  );
}
