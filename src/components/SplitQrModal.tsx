import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, QrCode, Copy, Check, Download, Share2, Users, DollarSign, ArrowRight } from 'lucide-react';
import { SplitBillData, SplitPersonPayment } from '../types';

interface SplitQrModalProps {
  tableNumber: string;
  orderNumber?: number;
  splitData: SplitBillData;
  onClose: () => void;
  onProceedToPrint?: () => void;
}

export const SplitQrModal: React.FC<SplitQrModalProps> = ({
  tableNumber,
  orderNumber,
  splitData,
  onClose,
  onProceedToPrint
}) => {
  const [selectedPersonIndex, setSelectedPersonIndex] = useState<number>(0);
  const [qrDataUrlMap, setQrDataUrlMap] = useState<Record<number, string>>({});
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'individual' | 'all'>('individual');

  const CLABE = '012180015893247891';
  const BANK = 'BBVA México';
  const BENEFICIARY = 'Dominica Brunch Ags';

  // Generate QR codes for all persons
  useEffect(() => {
    const generateQrs = async () => {
      const urls: Record<number, string> = {};
      for (let i = 0; i < splitData.persons.length; i++) {
        const person = splitData.persons[i];
        // Format CoDi / SPEI payload structure or smart payment link
        const refCode = `DOM-${tableNumber.replace(/\s+/g, '')}-${orderNumber || '101'}-P${i + 1}`;
        const payload = `spei://clabe=${CLABE}&beneficiario=${encodeURIComponent(
          BENEFICIARY
        )}&monto=${person.total.toFixed(2)}&concepto=${encodeURIComponent(
          `Consumo ${tableNumber} ${person.personName}`
        )}&ref=${refCode}`;

        try {
          const url = await QRCode.toDataURL(payload, {
            width: 320,
            margin: 2,
            color: {
              dark: '#1400B9',
              light: '#FAF8F5'
            }
          });
          urls[i] = url;
        } catch (err) {
          console.error('Error generating QR for person', i, err);
        }
      }
      setQrDataUrlMap(urls);
    };

    generateQrs();
  }, [splitData, tableNumber, orderNumber]);

  const activePerson: SplitPersonPayment | undefined = splitData.persons[selectedPersonIndex];

  const handleCopyPaymentInfo = (person: SplitPersonPayment, idx: number) => {
    const text = `*DOMINICA BRUNCH - Cobro Dividido*\n${tableNumber} • ${person.personName}\nTotal a Pagar: $${person.total.toFixed(
      2
    )} MXN\nCLABE Interbancaria: ${CLABE}\nBanco: ${BANK}\nBeneficiario: ${BENEFICIARY}\nConcepto: ${tableNumber} ${person.personName}`;

    navigator.clipboard?.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  const handleDownloadQr = (idx: number, personName: string) => {
    const dataUrl = qrDataUrlMap[idx];
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `QR_Cobro_${tableNumber.replace(/\s+/g, '_')}_${personName.replace(/\s+/g, '_')}.png`;
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white text-[#403F3F] rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-stone-200">
        
        {/* Modal Header */}
        <div className="bg-[#FAF8F5] p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1400B9] flex items-center justify-center text-white shadow-sm">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-[#1400B9]/10 text-[#1400B9] px-2 py-0.5 rounded-full">
                  Cobro Digital CoDi / SPEI
                </span>
                <span className="text-xs font-bold text-stone-500">{tableNumber}</span>
                {orderNumber && (
                  <span className="text-xs font-bold text-stone-600 bg-stone-200/70 px-2 py-0.5 rounded-md">
                    Turno #{orderNumber}
                  </span>
                )}
              </div>
              <h2 className="font-serif font-black text-lg text-[#403F3F] mt-0.5">
                Códigos QR de Cobro Individual
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Switcher (Individual vs Todos) */}
        <div className="px-4 sm:px-6 pt-4 flex items-center justify-between border-b border-stone-100 pb-3 gap-2">
          <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setViewMode('individual')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewMode === 'individual'
                  ? 'bg-white text-[#1400B9] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Comensal por Comensal
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewMode === 'all'
                  ? 'bg-white text-[#1400B9] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Ver Todos ({splitData.persons.length} QRs)
            </button>
          </div>

          <span className="text-xs text-stone-500 hidden sm:inline-block">
            {splitData.persons.length} partes generadas
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          
          {viewMode === 'individual' && activePerson && (
            <div className="space-y-4">
              
              {/* Comensal Selector Tabs */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {splitData.persons.map((person, idx) => {
                  const isSelected = idx === selectedPersonIndex;
                  return (
                    <button
                      key={person.id || idx}
                      type="button"
                      onClick={() => setSelectedPersonIndex(idx)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>{person.personName}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
                      }`}>
                        ${person.total.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* QR Display Card */}
              <div className="bg-[#FAF8F5] border border-stone-200 rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-6 shadow-xs">
                
                {/* Visual QR */}
                <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-sm flex flex-col items-center justify-center shrink-0">
                  {qrDataUrlMap[selectedPersonIndex] ? (
                    <img
                      src={qrDataUrlMap[selectedPersonIndex]}
                      alt={`QR Cobro ${activePerson.personName}`}
                      className="w-48 h-48 sm:w-52 sm:h-52 object-contain"
                    />
                  ) : (
                    <div className="w-48 h-48 flex items-center justify-center bg-stone-100 rounded-xl text-stone-400">
                      Generando QR...
                    </div>
                  )}
                  <p className="text-[10px] text-stone-500 font-mono mt-1 font-bold">
                    Escanea para pagar con App Bancaria
                  </p>
                </div>

                {/* Amount & Bank Info */}
                <div className="flex-1 space-y-3 w-full">
                  <div>
                    <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                      Importe a Pagar ({activePerson.personName}):
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif font-black text-3xl text-[#1400B9]">
                        ${activePerson.total.toFixed(2)}
                      </span>
                      <span className="text-xs font-bold text-stone-600">MXN</span>
                    </div>
                    <div className="text-[11px] text-stone-500 flex gap-3 mt-0.5">
                      <span>Subtotal: ${activePerson.subtotal.toFixed(2)}</span>
                      <span>•</span>
                      <span>Propina: ${activePerson.tipAmount.toFixed(2)} ({activePerson.tipPercentage}%)</span>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-stone-200 space-y-1 text-xs">
                    <div className="flex justify-between text-stone-600">
                      <span>Banco:</span>
                      <span className="font-bold text-stone-800">{BANK}</span>
                    </div>
                    <div className="flex justify-between text-stone-600">
                      <span>Beneficiario:</span>
                      <span className="font-bold text-stone-800">{BENEFICIARY}</span>
                    </div>
                    <div className="flex justify-between items-center text-stone-600 pt-1 border-t border-stone-100">
                      <span>CLABE:</span>
                      <span className="font-mono font-bold text-stone-900">{CLABE}</span>
                    </div>
                    <div className="flex justify-between text-stone-600">
                      <span>Concepto:</span>
                      <span className="font-mono text-[11px] text-stone-700">{tableNumber} {activePerson.personName}</span>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyPaymentInfo(activePerson, selectedPersonIndex)}
                      className="flex-1 py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition border border-stone-300"
                    >
                      {copiedIndex === selectedPersonIndex ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedIndex === selectedPersonIndex ? 'Copiado al Portapapeles' : 'Copiar Datos SPEI'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadQr(selectedPersonIndex, activePerson.personName)}
                      className="py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition border border-stone-300"
                      title="Descargar imagen QR"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Guardar QR</span>
                    </button>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* Mode All: Show Grid of QRs */}
          {viewMode === 'all' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {splitData.persons.map((person, idx) => (
                <div
                  key={person.id || idx}
                  className="bg-[#FAF8F5] border border-stone-200 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs"
                >
                  <div className="bg-white p-2 rounded-xl border border-stone-200 shrink-0">
                    {qrDataUrlMap[idx] ? (
                      <img
                        src={qrDataUrlMap[idx]}
                        alt={`QR ${person.personName}`}
                        className="w-24 h-24 object-contain"
                      />
                    ) : (
                      <div className="w-24 h-24 bg-stone-100 flex items-center justify-center text-[10px] text-stone-400">
                        QR
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1 text-xs">
                    <span className="font-extrabold text-[#403F3F] block">{person.personName}</span>
                    <div className="font-serif font-black text-lg text-[#1400B9]">
                      ${person.total.toFixed(2)} MXN
                    </div>
                    <p className="text-[10px] text-stone-500">
                      Sub: ${person.subtotal.toFixed(2)} + Propina: ${person.tipAmount.toFixed(2)}
                    </p>
                    
                    <button
                      type="button"
                      onClick={() => handleCopyPaymentInfo(person, idx)}
                      className="mt-1 py-1 px-2 bg-white hover:bg-stone-100 border border-stone-300 rounded-lg text-[10px] font-bold text-stone-700 flex items-center gap-1 transition"
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedIndex === idx ? 'Copiado' : 'Copiar datos'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-[#FAF8F5] border-t border-stone-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-2xl font-bold text-xs transition"
          >
            Cerrar Visor QR
          </button>

          {onProceedToPrint && (
            <button
              type="button"
              onClick={onProceedToPrint}
              className="px-6 py-2.5 bg-[#1400B9] hover:bg-[#0f008c] text-white rounded-2xl font-bold text-xs shadow-md transition flex items-center gap-2"
            >
              <span>Imprimir Ticket de Cuenta</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
