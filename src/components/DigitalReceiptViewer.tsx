import React, { useState } from 'react';
import { nombrePlataforma } from './PlataformasModal';
import { Order } from '../types';
import {
  Printer,
  Share2,
  CheckCircle2,
  Clock,
  Bell,
  Smartphone,
  Copy,
  Check,
  MessageSquare,
  MapPin,
  Coffee,
  ShieldCheck,
  Sparkles,
  Gift,
  Tag
} from 'lucide-react';
import { DominicaLogo } from './DominicaLogo';
import { buildReceiptUrl } from '../utils/receiptEncoder';

interface DigitalReceiptViewerProps {
  order: Order;
  onBackToApp?: () => void; // only if opened from internal staff modal, otherwise undefined for external customer
}

export const DigitalReceiptViewer: React.FC<DigitalReceiptViewerProps> = ({ order }) => {
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedCoupon, setCopiedCoupon] = useState<boolean>(false);
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [sentWhatsapp, setSentWhatsapp] = useState<boolean>(false);

  const receiptUrl = buildReceiptUrl(order);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(receiptUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCoupon(true);
    setTimeout(() => setCopiedCoupon(false), 2500);
  };

  const handleSendWhatsapp = () => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const luckyText = order.luckyReward?.isWinner
      ? `\n\n🎉 *¡TICKET PREMIADO DE LA SUERTE!* 🎉\n¡Felicidades ${order.customerName || 'Comensal'}! Tu compra fue premiada con un *${order.luckyReward.discountPercentage}% DE DESCUENTO* para tu próxima visita en Dominica Brunch.\n🔑 *Código Cupón:* ${order.luckyReward.couponCode}\n📅 *Válido hasta:* ${order.luckyReward.expiresAt}`
      : '';

    const message = `*DOMINICA BRUNCH - Comprobante Digital*\nTurno: #${order.orderNumber} | ${order.tableNumber}\nCliente: ${order.customerName || 'Comensal'}\nTotal Pagado: $${order.total.toFixed(2)} MXN${luckyText}\n\nPuedes consultar e imprimir tu ticket oficial aquí:\n${receiptUrl}\n\n¡Gracias por tu visita a Dominica Brunch!`;

    const waUrl = cleanPhone
      ? `https://wa.me/52${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;

    window.open(waUrl, '_blank');
    setSentWhatsapp(true);
    setTimeout(() => setSentWhatsapp(false), 4000);
  };

  const splitBillData = order.splitBill;
  const splitPersons = splitBillData?.persons || (splitBillData as any)?.shares || [];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#403F3F] py-6 px-3 sm:px-6 flex flex-col items-center justify-start">
      
      {/* Brand Header: Standalone Customer View (No access to POS, Caja, Inventario, KDS, Reports) */}
      <header className="w-full max-w-md flex flex-col items-center justify-center text-center mb-5 pt-2">
        <div className="flex items-center gap-2 mb-1.5">
          <DominicaLogo
            variant="horizontal"
            size="md"
            textColor="#403F3F"
            emblemColor="#1400B9"
            showSubtitle={false}
          />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium">
          <MapPin className="w-3.5 h-3.5 text-[#1400B9]" />
          <span>Bosques del Prado Norte #104 • Aguascalientes, Ags.</span>
        </div>
      </header>

      {/* Real-time Order Status Banner */}
      <div className="w-full max-w-md mb-4 bg-white border border-stone-200 rounded-3xl p-4 shadow-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 ${
            order.status === 'ready'
              ? 'bg-emerald-600 animate-pulse'
              : order.status === 'completed'
              ? 'bg-stone-700'
              : 'bg-[#1400B9]'
          }`}>
            {order.status === 'ready' ? (
              <Bell className="w-5 h-5" />
            ) : order.status === 'completed' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Clock className="w-5 h-5" />
            )}
          </div>
          <div>
            <span className="text-[10px] uppercase font-black text-stone-500 tracking-wider block">
              Estado de tu Orden:
            </span>
            <span className="text-xs font-extrabold text-[#403F3F]">
              {order.status === 'ready'
                ? '¡LISTO PARA RECOGER EN BARRA!'
                : order.status === 'completed'
                ? 'Completado / Entregado'
                : 'En Preparación (Cocina & Barra)'}
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-stone-400 block font-bold">Localizador:</span>
          <span className="text-xs font-black px-2.5 py-1 bg-[#1400B9]/10 text-[#1400B9] rounded-lg inline-block">
            Turno #{order.orderNumber}
          </span>
        </div>
      </div>

      {/* Celebratory Lucky Ticket Card if Winner */}
      {order.luckyReward && order.luckyReward.isWinner && (
        <div className="w-full max-w-md mb-4 bg-gradient-to-br from-amber-500/10 via-amber-400/20 to-orange-500/10 border-2 border-amber-400 rounded-3xl p-5 shadow-md relative overflow-hidden animate-in fade-in slide-in-from-top-3 duration-300">
          <div className="absolute top-2 right-3 flex items-center gap-1 text-amber-600">
            <Sparkles className="w-4 h-4 animate-spin text-amber-500" style={{ animationDuration: '4s' }} />
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Gift className="w-6 h-6" />
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-700 font-black text-xs uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>¡Ticket Premiado de la Suerte!</span>
              </div>

              <h4 className="text-sm font-black text-stone-900 leading-tight">
                ¡Felicidades, {order.customerName || 'amig@'}! Ganaste un {order.luckyReward.discountPercentage}% de Descuento
              </h4>

              <p className="text-[11px] text-stone-600 font-medium">
                Tu compra fue seleccionada en el sorteo aleatorio de cada 50 tickets para tu próxima visita.
              </p>

              {/* Coupon Code Pill */}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <div className="bg-white px-3 py-1.5 rounded-xl border border-amber-300 font-mono font-black text-xs text-[#1400B9] flex items-center gap-1.5 shadow-2xs">
                  <Tag className="w-3 h-3 text-amber-500" />
                  <span>{order.luckyReward.couponCode}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyCoupon(order.luckyReward!.couponCode)}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition flex items-center gap-1 shadow-2xs cursor-pointer"
                >
                  {copiedCoupon ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCoupon ? '¡Copiado!' : 'Copiar Cupón'}</span>
                </button>
              </div>

              <p className="text-[10px] text-stone-500 pt-1">
                📅 Válido hasta el <span className="font-bold text-stone-700">{order.luckyReward.expiresAt}</span> en sucursal Bosques del Prado.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Authentic Thermal Receipt Paper Container */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-300 overflow-hidden relative">
        
        {/* Paper top jagged simulation */}
        <div className="h-2 bg-stone-200/50 border-b border-dashed border-stone-300"></div>

        <div className="p-6 sm:p-7 font-mono text-xs text-stone-800 space-y-4">
          
          {/* Header */}
          <div className="text-center space-y-1">
            <div className="inline-block bg-[#1400B9] text-white px-2.5 py-0.5 rounded text-[10px] font-sans font-black tracking-widest uppercase mb-1">
              COMPROBANTE DIGITAL OFICIAL
            </div>
            <h1 className="text-lg font-extrabold tracking-widest text-[#403F3F] uppercase">
              DOMINICA BRUNCH
            </h1>
            <p className="text-[10px] text-stone-600">Bosques del Prado Norte #104, Aguascalientes, Ags.</p>
            <p className="text-[10px] text-stone-600">RFC: DBR240811-A01 • Auto-Servicio & Café de Especialidad</p>
            <p className="text-[10px] text-stone-400">================================</p>
            <div className="py-1 px-2 bg-stone-100 rounded-lg text-stone-800 font-bold text-[11px] uppercase tracking-wider">
              ¡Gracias por tu visita, {order.customerName ? order.customerName.toUpperCase() : 'COMENSAL'}!
            </div>
            <p className="text-[10px] text-stone-400">================================</p>
          </div>

          {/* Turno Header Highlight */}
          <div className="bg-stone-100 p-3.5 rounded-2xl text-center border border-stone-300">
            <p className="text-[10px] uppercase font-semibold text-stone-600 tracking-wider">
              NÚMERO DE TURNO / LOCALIZADOR
            </p>
            <p className="text-4xl font-black text-[#1400B9] tracking-wider my-0.5">
              #{order.orderNumber}
            </p>
            <p className="text-xs font-bold text-stone-800">
              {order.tableNumber}
            </p>
            <p className="text-[11px] font-semibold text-stone-600 mt-0.5">
              Titular: <span className="font-bold text-stone-900">{order.customerName || 'Comensal'}</span>
            </p>
          </div>

          {/* Metadata */}
          <div className="space-y-0.5 text-[11px] border-b border-stone-200 pb-2">
            <div className="flex justify-between">
              <span className="text-stone-500">Fecha:</span>
              <span className="font-semibold">
                {new Date(order.createdAt).toLocaleDateString('es-MX', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Hora:</span>
              <span className="font-semibold">
                {new Date(order.createdAt).toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Cliente / Titular:</span>
              <span className="font-bold text-[#1400B9]">{order.customerName || 'Comensal'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Método de Pago:</span>
              <span className="font-bold uppercase text-[#1400B9]">
                {order.plataforma ? nombrePlataforma(order.plataforma) : order.paymentMethod.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-2 pt-1">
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
                    <span className="font-bold">{item.unitPrice < 0 ? '-' : ''}${Math.abs(item.unitPrice * item.quantity).toFixed(2)}</span>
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
                    <div className="pl-4 text-[10px] text-amber-800 font-semibold">
                      * Nota: {item.notes}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-[10px] text-stone-400 text-center">================================</p>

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
            <div className="flex justify-between font-black text-base text-stone-900 pt-1.5 border-t-2 border-stone-900">
              <span>TOTAL PAGADO:</span>
              <span className="text-[#1400B9]">${order.total.toFixed(2)} MXN</span>
            </div>

              {/* Split bill breakdown */}
              {splitBillData && splitPersons.filter((p: any) => (p.total || p.totalWithTip || 0) > 0).length > 0 && (
                <div className="pt-2 mt-2 border-t border-dashed border-stone-300 text-[10px] space-y-1.5 bg-stone-50 p-2.5 rounded-xl">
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

              {/* Lucky Ticket Reward Voucher in Paper format if Winner */}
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
                    * Válido hasta: {order.luckyReward.expiresAt}. Presenta este ticket digital para canjear.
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

          <div className="text-center pt-2">
            <p className="text-[9px] text-stone-400 font-mono">
              FOLIO DIGITAL: {order.id.slice(0, 18)} • {new Date(order.createdAt).getTime()}
            </p>
          </div>

        </div>

        {/* Paper bottom jagged simulation */}
        <div className="h-2 bg-stone-200/50 border-t border-dashed border-stone-300"></div>
      </div>

      {/* Share / Send to Phone Panel for the customer */}
      <div className="w-full max-w-md mt-5 bg-white rounded-3xl p-5 border border-stone-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#1400B9]" />
            <h3 className="font-bold text-sm text-[#403F3F]">
              Guardar o Reenviar este Ticket
            </h3>
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider text-[#1400B9] bg-[#1400B9]/10 px-2 py-0.5 rounded-full">
            Digital
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                +52
              </span>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="449 123 4567"
                maxLength={14}
                className="w-full pl-11 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1400B9]"
              />
            </div>

            <button
              type="button"
              onClick={handleSendWhatsapp}
              className="px-4 py-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{sentWhatsapp ? '¡Enviado!' : 'WhatsApp'}</span>
            </button>
          </div>

          <p className="text-[10px] text-stone-500">
            Ingresa un número para enviar o compartir este comprobante por WhatsApp.
          </p>
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex-1 py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border border-stone-200 cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? '¡Enlace Copiado!' : 'Copiar Enlace'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="py-2 px-4 bg-[#1400B9] hover:bg-[#0f008c] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Security notice and disclaimer for external guests */}
      <footer className="w-full max-w-md mt-4 text-center space-y-1 pb-6">
        <div className="flex items-center justify-center gap-1 text-[11px] text-stone-400 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Comprobante de compra exclusivo para el cliente</span>
        </div>
        <p className="text-[10px] text-stone-400">
          Dominica Brunch Aguascalientes • Horario: Mar a Dom 8:00 AM - 3:00 PM
        </p>
      </footer>

    </div>
  );
};
