import React, { useRef, useState } from 'react';
import { X, Upload, Layers, CheckCircle, AlertTriangle } from 'lucide-react';
import type { Recetario } from '../recetario/recetarioDominica';
import { RecetarioResumen, recetarioDesdeCsv } from '../utils/importRecetario';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onImport: (recetario?: Recetario) => RecetarioResumen;
}

export const RecetarioImportModal: React.FC<Props> = ({ isOpen, onClose, onImport }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [archivos, setArchivos] = useState<{ nombre: string; texto: string }[]>([]);
  const [resumen, setResumen] = useState<RecetarioResumen | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const cerrar = () => {
    setArchivos([]);
    setResumen(null);
    setError(null);
    onClose();
  };

  const elegirArchivos = async (lista: FileList | null) => {
    if (!lista) return;
    const leidos = await Promise.all(
      Array.from(lista).map(async (f) => ({ nombre: f.name, texto: await f.text() }))
    );
    setArchivos(leidos);
    setResumen(null);
    setError(null);
  };

  const importarCsv = () => {
    const { recetario, archivos: reconocidos } = recetarioDesdeCsv(archivos.map((a) => a.texto));
    if (reconocidos.length === 0) {
      setError('No reconocí los archivos. Usa productos.csv, recetas.csv e insumos.csv con sus columnas originales.');
      return;
    }
    setResumen(onImport(recetario));
  };

  const importarIncluido = () => {
    if (confirm('¿Cargar el recetario de Dominica que ya viene en el punto de venta?')) {
      setResumen(onImport());
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={cerrar}>
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif font-black text-xl text-stone-900">Importar recetario</h2>
            <p className="text-xs text-stone-500 mt-1">
              Actualiza precios, recetas, costos e insumos. Los platillos que ya tienes conservan su foto y su nombre;
              los que faltan se agregan. Después puedes editar todo como siempre.
            </p>
          </div>
          <button onClick={cerrar} className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-500" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!resumen && (
          <>
            <div className="rounded-2xl border border-stone-200 p-4 space-y-3">
              <p className="text-xs font-bold text-stone-800">Subir archivos CSV</p>
              <p className="text-[11px] text-stone-500">
                Elige <strong>productos.csv</strong>, <strong>recetas.csv</strong> y, si quieres actualizar precios de
                compra, <strong>insumos.csv</strong>. Puedes subir solo uno: lo demás se toma del recetario incluido.
              </p>
              <input
                ref={inputRef}
                type="file"
                accept=".csv,text/csv"
                multiple
                className="hidden"
                onChange={(e) => elegirArchivos(e.target.files)}
              />
              <button
                onClick={() => inputRef.current?.click()}
                className="w-full py-2.5 px-4 bg-white hover:bg-stone-50 text-stone-700 border border-dashed border-stone-300 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{archivos.length ? 'Cambiar archivos' : 'Elegir archivos CSV'}</span>
              </button>
              {archivos.length > 0 && (
                <ul className="text-[11px] text-stone-600 space-y-0.5">
                  {archivos.map((a) => (
                    <li key={a.nombre}>• {a.nombre}</li>
                  ))}
                </ul>
              )}
              {error && <p className="text-[11px] text-rose-600 font-bold">{error}</p>}
              <button
                onClick={importarCsv}
                disabled={archivos.length === 0}
                className="w-full py-2.5 px-4 bg-[#1400B9] hover:bg-[#100096] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Importar archivos</span>
              </button>
            </div>

            <div className="rounded-2xl border border-stone-200 p-4 space-y-3">
              <p className="text-xs font-bold text-stone-800">O usar el recetario incluido</p>
              <p className="text-[11px] text-stone-500">
                El recetario de Dominica con los precios del menú impreso, sus recetas y 78 insumos.
              </p>
              <button
                onClick={importarIncluido}
                className="w-full py-2.5 px-4 bg-white hover:bg-[#1400B9]/5 text-[#1400B9] border border-[#1400B9]/30 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>Cargar recetario de Dominica</span>
              </button>
            </div>
          </>
        )}

        {resumen && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <CheckCircle className="w-5 h-5" />
              <span>Recetario cargado</span>
            </div>
            <ul className="text-xs text-stone-700 space-y-1">
              <li>
                <strong>{resumen.actualizados.length}</strong> platillos actualizados y{' '}
                <strong>{resumen.nuevos.length}</strong> nuevos.
              </li>
              <li>
                <strong>{resumen.insumosNuevos}</strong> insumos nuevos y{' '}
                <strong>{resumen.insumosActualizados}</strong> actualizados.
              </li>
            </ul>
            {resumen.insumosSinPrecio.length > 0 && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-800 flex gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Sin precio (captúralos en Insumos para que el costo sea exacto):{' '}
                  {resumen.insumosSinPrecio.join(', ')}.
                </span>
              </div>
            )}
            {resumen.avisos.length > 0 && (
              <ul className="text-[11px] text-stone-500 space-y-0.5">
                {resumen.avisos.map((a) => (
                  <li key={a}>• {a}</li>
                ))}
              </ul>
            )}
            <button
              onClick={cerrar}
              className="w-full py-2.5 px-4 bg-[#1400B9] hover:bg-[#100096] text-white rounded-2xl font-bold text-xs cursor-pointer"
            >
              Listo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
