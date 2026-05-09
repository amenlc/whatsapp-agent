"use client";

interface QRScreenProps {
  qr: string | null;
  qrAvailable: boolean;
}

export default function QRScreen({ qr, qrAvailable }: QRScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg p-10 flex flex-col items-center gap-6 max-w-sm w-full">
        <h1 className="text-2xl font-bold text-gray-800">WhatsApp Agent</h1>
        <p className="text-gray-500 text-center text-sm">
          Escanea el código QR con WhatsApp en tu teléfono para conectar
        </p>

        {qr && qrAvailable ? (
          <div className="border-4 border-green-400 rounded-xl p-2">
            <img
              src={qr}
              alt="Código QR de WhatsApp"
              width={256}
              height={256}
              className="rounded-lg"
            />
          </div>
        ) : (
          <div className="w-64 h-64 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-green-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">
              {qrAvailable ? "Cargando QR..." : "Conectando..."}
            </p>
          </div>
        )}

        <p className="text-xs text-gray-400 text-center">
          El QR se actualiza automáticamente si expira
        </p>
      </div>
    </div>
  );
}
