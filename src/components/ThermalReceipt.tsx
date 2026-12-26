import React, { useEffect, useState } from 'react';
import { nombrePlataforma } from './PlataformasModal';
import { Order, SplitBillData } from '../types';
import QRCode from 'qrcode';
import {
  Printer,
  X,
  CheckCircle,
  QrCode,
  Smartphone,
  MessageSquare,
  Copy,
  Check,
  Send,
  ExternalLink,
  Share2
} from 'lucide-react';
import { SplitQrModal } from './SplitQrModal';
import { buildReceiptUrl } from '../utils/receiptEncoder';

interface ThermalReceiptProps {
  order: Order | null;
  onClose: () => void;
  onOpenQr?: (splitData: SplitBillData) => void;
}

export const ThermalReceipt: React.FC<ThermalReceiptProps> = ({ order, onClose, onOpenQr }) => {
  const [activeTab, setActiveTab] = useState<'ticket' | 'phone' | 'scan_qr'>('ticket');
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [receiptQrUrl, setReceiptQrUrl] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [sentWhatsapp, setSentWhatsapp] = useState<boolean>(false);
  const [sentSms, setSentSms] = useState<boolean>(false);

  if (!order) return null;

  const receiptUrl = buildReceiptUrl(order);

  // Generate Digital Receipt QR for mobile scanning
  useEffect(() => {
    QRCode.toDataURL(receiptUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#1400B9',
        light: '#FAF8F5'
      }
    })
      .then(url => setReceiptQrUrl(url))
      .catch(err => console.error('Error generating receipt QR', err));
  }, [receiptUrl]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(receiptUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleSendWhatsapp = () => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const luckyText = order.luckyReward?.isWinner
      ? `\n\n🎉 *¡TICKET PREMIADO DE LA SUERTE!* 🎉\n¡Felicidades ${order.customerName || 'Comensal'}! Tu compra fue premiada con un *${order.luckyReward.discountPercentage}% DE DESCUENTO* para tu próxima visita en Dominica Brunch.\n🔑 *Código Cupón:* ${order.luckyReward.couponCode}\n📅 *Válido hasta:* ${order.luckyReward.expiresAt}`
      : '';

    const message = `*DOMINICA BRUNCH - Comprobante de Consumo*\nTurno: #${order.orderNumber} | ${order.tableNumber}\nCliente: ${order.customerName || 'Comensal'}\nTotal: $${order.total.toFixed(2)} MXN${luckyText}\n\n📄 Ver tu Ticket Digital Oficial:\n${receiptUrl}\n\n¡Gracias por tu visita a Dominica Brunch!`;

    const url = cleanPhone
      ? `https://wa.me/52${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank');
    setSentWhatsapp(true);
    setTimeout(() => setSentWhatsapp(false), 3500);
  };

  const handleSendSms = () => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const luckyText = order.luckyReward?.isWinner
      ? ` 🎉 ¡Ganaste ${order.luckyReward.discountPercentage}% desc! Cupón: ${order.luckyReward.couponCode}`
      : '';
    const message = `Dominica Brunch - Ticket #${order.orderNumber} (${order.tableNumber}) para ${order.customerName || 'Comensal'}. Total: $${order.total.toFixed(2)} MXN.${luckyText} Ver ticket digital: ${receiptUrl}`;

    const smsUrl = cleanPhone
      ? `sms:+52${cleanPhone}?body=${encodeURIComponent(message)}`
      : `sms:?body=${encodeURIComponent(message)}`;

    window.location.href = smsUrl;
    setSentSms(true);
    setTimeout(() => setSentSms(false), 3500);
  };

  const splitBillData: SplitBillData | undefined = order.splitBill;
  const splitPersons = splitBillData?.persons || (splitBillData as any)?.shares || [];

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
        <div className="bg-white text-gray-900 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden flex flex-col max-h-[92vh] border border-stone-200">
          
          {/* Modal Header */}
          <div className="bg-[#FAF8F5] border-b border-stone-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#1400B9] text-white flex items-center justify-center font-bold">
                <Printer className="w-4 h-4" />
              </div>
              <div>
                <span className="font-serif font-black text-[#403F3F] text-sm block">
                  Comprobante Térmico & Digital
                </span>
                <span className="text-[10px] text-stone-500 font-bold">
                  Turno #{order.orderNumber} • {order.tableNumber}
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-stone-800 rounded-xl hover:bg-stone-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Tab Switcher */}
          <div className="px-4 pt-3 pb-2 bg-[#FAF8F5] border-b border-stone-200 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('ticket')}
              className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'ticket'
                  ? 'bg-white text-[#1400B9] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Ticket</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('phone')}
              className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'phone'
                  ? 'bg-white text-[#1400B9] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>A Celular</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('scan_qr')}
              className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'scan_qr'
                  ? 'bg-white text-[#1400B9] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Escanear QR</span>
            </button>
          </div>

          {/* Body Content based on Active Tab */}
          <div className="overflow-y-auto flex-1">
            
            {/* TAB 1: THERMAL TICKET PREVIEW */}
            {activeTab === 'ticket' && (
              <div className="p-5 sm:p-6 bg-stone-50 font-mono text-xs text-stone-800 space-y-4 shadow-inner border-b border-dashed border-stone-300">
                {/* Header */}
                <div className="text-center space-y-1">
                  <h2 className="text-base font-extrabold tracking-widest text-[#403F3F] uppercase">
                    DOMINICA BRUNCH
                  </h2>
                  <p className="text-[10px] text-stone-600">Bosques del Prado Norte #104, Ags.</p>
                  <p className="text-[10px] text-stone-600">RFC: DBR240811-A01 | Auto-Servicio</p>
                  <p className="text-[10px] text-stone-500">--------------------------------</p>
                  <div className="py-1 px-2 bg-stone-200/80 rounded-lg text-stone-800 font-bold text-[11px] uppercase tracking-wider">
                    ¡Gracias por tu visita, {order.customerName ? order.customerName.toUpperCase() : 'COMENSAL'}!
                  </div>
                  <p className="text-[10px] text-stone-500">--------------------------------</p>
                </div>

                {/* Turn Number Header */}
                <div className="bg-stone-200/80 p-3 rounded-2xl text-center border border-stone-300">
                  <p className="text-[10px] uppercase font-semibold text-stone-600">NÚMERO DE TURNO / POS</p>
                  <p className="text-3xl font-black text-[#1400B9] tracking-wider my-0.5">
                    #{order.orderNumber}
                  </p>
                  <p className="text-xs font-bold text-stone-800">{order.tableNumber}</p>
                  <p className="text-[10px] font-semibold text-stone-600 mt-0.5">
                    Titular: <span className="font-bold text-stone-900">{order.customerName || 'Comensal'}</span>
                  </p>
                </div>

                {/* Meta Info */}
                <div className="space-y-0.5 text-[11px]">
                  <div className="flex justify-between">
                    <span>Fecha:</span>
                    <span>{new Date(order.createdAt).toLocaleDateString('es-MX')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hora:</span>
                    <span>{new Date(order.createdAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cliente / Titular:</span>
                    <span className="font-bold text-[#1400B9]">{order.customerName || 'Comensal'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tipo Pago:</span>
                    <span className="uppercase font-semibold">{order.plataforma ? nombrePlataforma(order.plataforma) : order.paymentMethod.replace('_', ' ')}</span>
                  </div>
                </div>

                <p className="text-[10px] text-stone-500 text-center">--------------------------------</p>

                {/* Items */}
                <div className="space-y-2">
                  <div className="flex justify-between font-bold text-stone-900 border-b border-stone-300 pb-1">
                    <span>CANT   DESCRIPCIÓN</span>
                    <span>IMPORTE</span>
                  </div>
                  {order.items.map((item, idx) => {
                    const optionsExtra = (item.selectedOptions || []).reduce((sum, opt) => sum + (opt.priceExtra || 0), 0);
                    const basePrice = Math.max(0, item.unitPrice - optionsExtra);
                    const hasExtras = optionsExtra > 0 || (item.selectedOptions && item.selectedOptions.length > 0);

                    return (
                      <div key={idx} className="space-y-0.5">
                        <div className="flex justify-between font-medium">
                          <span>{item.quantity}x {item.productName}{item.originalPrice !== undefined ? ` (${item.promoLabel ?? '2x1 / cortesía'})` : ''}</span>
                          <span>{item.unitPrice < 0 ? '-' : ''}${Math.abs(item.unitPrice * item.quantity).toFixed(2)}</span>
                        </div>
                        {hasExtras && basePrice > 0 && optionsExtra > 0 && (
                          <div className="pl-4 text-[10px] text-stone-500 flex justify-between">
                            <span>• Precio base:</span>
                            <span>${(basePrice * item.quantity).toFixed(2)} (${basePrice.toFixed(2)} c/u)</span>
                          </div>
                        )}
                        {item.selectedOptions && item.selectedOptions.length > 0 && (
                          <div className="pl-4 space-y-0.5">
                            {item.selectedOptions.map((o, oIdx) => (
                              <div key={oIdx} className="text-[10px] text-stone-600 italic flex justify-between">
                                <span>+ {o.groupName}: {o.optionName}</span>
                                {o.priceExtra > 0 ? (
                                  <span className="font-semibold text-stone-700">+${(o.priceExtra * item.quantity).toFixed(2)}</span>
                                ) : (
                                  <span className="text-stone-400">Incluido</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        {item.notes && (
                          <div className="pl-4 text-[10px] text-amber-700 font-semibold">
                            * Nota: {item.notes}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="text-[10px] text-stone-500 text-center">--------------------------------</p>

                {/* Totals */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal:</span>
                    <span>${order.subtotal.toFixed(2)} MXN</span>
                  </div>
                  {order.tipAmount && order.tipAmount > 0 ? (
                    <div className="flex justify-between text-stone-600">
                      <span>Propina ({order.tipPercentage || 0}%):</span>
                      <span>+${order.tipAmount.toFixed(2)} MXN</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between font-extrabold text-sm text-stone-900 pt-1 border-t border-stone-300">
                    <span>TOTAL PAGADO:</span>
                    <span>${order.total.toFixed(2)} MXN</span>
                  </div>

                  {/* Split Bill Ticket Details */}
                  {splitBillData && splitPersons.filter((p: any) => (p.total || p.totalWithTip || 0) > 0).length > 0 && (
                    <div className="pt-2 mt-2 border-t border-dashed border-stone-300 text-[10px] space-y-1.5 bg-stone-100/60 p-2 rounded">
                      <p className="font-bold uppercase text-stone-800">
                        Desglose División de Cuenta ({splitBillData.mode === 'even' || (splitBillData as any).type === 'even' ? `${splitPersons.filter((p: any) => (p.total || p.totalWithTip || 0) > 0).length} personas` : 'Por platillo'}):
                      </p>
                      {splitPersons.filter((p: any) => (p.total || p.totalWithTip || 0) > 0).map((person: any, sIdx: number) => {
                        const name = person.personName || person.guestName || `Comensal ${sIdx + 1}`;
                        const method = (person.paymentMethod || 'Efectivo').replace('_', ' ');
                        const amt = person.total || person.totalWithTip || 0;
                        return (
                          <div key={person.id || sIdx} className="flex justify-between text-stone-700">
                            <span>{name} ({method}):</span>
                            <span className="font-bold">${amt.toFixed(2)}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {/* Lucky Ticket Reward Voucher if Winner (Every 50 tickets randomized) */}
                  {order.luckyReward && order.luckyReward.isWinner && (
                    <div className="pt-3 mt-3 border-2 border-dashed border-[#1400B9] bg-[#1400B9]/5 p-3.5 rounded-2xl text-center space-y-1.5 text-stone-900">
                      <div className="flex items-center justify-center gap-1 text-[#1400B9] font-black text-xs">
                        <span>★ ★ ★</span>
                        <span>¡TICKET PREMIADO DE LA SUERTE!</span>
                        <span>★ ★ ★</span>
                      </div>
                      <p className="text-[10px] text-stone-700 font-medium">
                        ¡Felicidades <span className="font-extrabold text-[#1400B9]">{order.customerName || 'Comensal'}</span>!
                      </p>
                      <p className="text-[9px] text-stone-500 uppercase tracking-wider font-semibold">
                        Sorteo aleatorio cada 50 tickets
                      </p>
                      <div className="py-1 px-3 bg-[#1400B9] text-white rounded-xl inline-block font-black text-sm my-1 shadow-2xs">
                        {order.luckyReward.discountPercentage}% DE DESCUENTO
                      </div>
                      <p className="text-[10px] text-stone-800 font-bold">
                        En tu próximo consumo en Dominica Brunch
                      </p>
                      <div className="bg-white border border-dashed border-stone-400 py-1.5 px-2.5 rounded-xl font-mono font-black text-xs text-[#1400B9] inline-block tracking-wider my-1">
                        CÓDIGO: {order.luckyReward.couponCode}
                      </div>
                      <p className="text-[9px] text-stone-500 italic">
                        * Válido hasta: {order.luckyReward.expiresAt}. Presenta este ticket físico o digital para canjear.
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer message & quote */}
                <div className="text-center pt-3 space-y-1 text-[10px] text-stone-600 border-t border-stone-300">
                  <p className="font-bold text-stone-800">
                    ¡Esperamos verte pronto, {order.customerName || 'amig@ de Dominica'}!
                  </p>
                  <p className="font-medium">"En el agua de la memoria, cada sabor despierta el alba."</p>
                  <p className="italic text-stone-500">- Dolores Castro (Poetisa Hidrocálida)</p>
                </div>
              </div>
            )}

            {/* TAB 2: SEND TO PHONE (WHATSAPP / SMS) */}
            {activeTab === 'phone' && (
              <div className="p-6 space-y-5">
                <div className="bg-[#FAF8F5] border border-stone-200 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-[#1400B9]">
                    <Smartphone className="w-5 h-5" />
                    <span className="font-bold text-xs uppercase tracking-wider">
                      Enviar Ticket Digital al Cliente
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">
                    Envía el comprobante digital idéntico con desglose de platillos, propina y enlace oficial directo al teléfono del comensal.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-stone-700">
                    Número de Celular (10 dígitos):
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                      +52
                    </span>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="449 123 4567"
                      maxLength={14}
                      className="w-full pl-12 pr-4 py-2.5 bg-stone-50 border border-stone-300 rounded-2xl text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1400B9]"
                    />
                  </div>
                </div>

                {/* Send Buttons */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleSendWhatsapp}
                    className="w-full py-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{sentWhatsapp ? '¡Abriendo WhatsApp...!' : 'Enviar por WhatsApp'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendSms}
                    className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-stone-600" />
                    <span>{sentSms ? '¡Abriendo Mensajes SMS...!' : 'Enviar por Mensaje SMS'}</span>
                  </button>
                </div>

                {/* Direct Link Copier */}
                <div className="pt-3 border-t border-stone-200">
                  <div className="flex items-center justify-between bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-xs">
                    <span className="text-[11px] font-mono text-stone-500 truncate max-w-[200px]">
                      {receiptUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-2.5 py-1 bg-white hover:bg-stone-100 border border-stone-300 rounded-lg text-[10px] font-bold text-[#1400B9] flex items-center gap-1 transition shrink-0"
                    >
                      {copiedLink ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedLink ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SCAN QR WITH SMARTPHONE */}
            {activeTab === 'scan_qr' && (
              <div className="p-6 text-center space-y-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#1400B9] bg-[#1400B9]/10 px-2.5 py-0.5 rounded-full">
                    Escaneo con Cámara de Celular
                  </span>
                  <h3 className="font-serif font-black text-lg text-[#403F3F] mt-1">
                    Ticket Digital en Tiempo Real
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Apunta con la cámara de tu celular para abrir este ticket digital idéntico.
                  </p>
                </div>

                {/* QR Code Container */}
                <div className="bg-[#FAF8F5] border border-stone-200 rounded-3xl p-4 flex flex-col items-center justify-center shadow-xs max-w-[260px] mx-auto">
                  {receiptQrUrl ? (
                    <img
                      src={receiptQrUrl}
                      alt="QR Ticket Digital"
                      className="w-48 h-48 rounded-xl object-contain bg-white p-2 border border-stone-200"
                    />
                  ) : (
                    <div className="w-48 h-48 bg-stone-100 rounded-xl flex items-center justify-center text-xs text-stone-400">
                      Generando QR...
                    </div>
                  )}

                  <div className="mt-2 text-center">
                    <span className="text-[11px] font-bold text-stone-700 block">
                      Turno #{order.orderNumber} • ${order.total.toFixed(2)} MXN
                    </span>
                    <span className="text-[10px] text-stone-500">
                      Compatible con iOS y Android
                    </span>
                  </div>
                </div>

                {/* Action Buttons for QR Tab */}
                <div className="flex gap-2 max-w-[260px] mx-auto">
                  <a
                    href={receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border border-stone-300"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir en Pestaña</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold flex items-center justify-center transition border border-stone-300"
                    title="Copiar Enlace"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

              </div>
            )}

          </div>

          {/* Modal Bottom Actions */}
          <div className="p-4 bg-[#FAF8F5] border-t border-stone-200 flex flex-col gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 bg-[#1400B9] hover:bg-[#0f008c] text-white py-2.5 px-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Ticket</span>
              </button>

              {splitBillData && (
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="py-2.5 px-3 bg-stone-100 hover:bg-stone-200 text-[#1400B9] border border-stone-300 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  <span>QRs SPEI</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-2xl font-bold text-xs transition cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Split QR Codes Modal if requested */}
      {showQrModal && splitBillData && (
        <SplitQrModal
          tableNumber={order.tableNumber}
          orderNumber={order.orderNumber}
          splitData={splitBillData}
          onClose={() => setShowQrModal(false)}
        />
      )}
    </>
  );
};
