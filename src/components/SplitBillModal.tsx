import React, { useState } from 'react';
import {
  Users,
  Divide,
  DollarSign,
  CreditCard,
  UserCheck,
  CheckCircle2,
  X,
  Printer,
  QrCode,
  Plus,
  Trash2,
  Copy,
  Check,
  Smartphone
} from 'lucide-react';
import { Order, OrderItem, PaymentMethod, SplitPersonPayment, SplitBillData } from '../types';
import { SplitQrModal } from './SplitQrModal';

interface SplitBillModalProps {
  order: Order | { items: OrderItem[]; subtotal: number; tableNumber: string; customerName?: string; orderNumber?: number };
  onClose: () => void;
  onConfirmSplitPayment: (splitData: SplitBillData) => void;
}

export const SplitBillModal: React.FC<SplitBillModalProps> = ({
  order,
  onClose,
  onConfirmSplitPayment
}) => {
  const [splitMode, setSplitMode] = useState<'even' | 'by_items'>('even');
  const [splitCount, setSplitCount] = useState<number>(2);

  // For Equal Split
  const [evenTipPercents, setEvenTipPercents] = useState<Record<number, number>>({
    0: 15,
    1: 15,
    2: 15,
    3: 15,
    4: 15,
    5: 15
  });
  const [evenPaymentMethods, setEvenPaymentMethods] = useState<Record<number, PaymentMethod>>({
    0: 'cash',
    1: 'pos_card',
    2: 'spei',
    3: 'cash'
  });
  const [evenPaidStatus, setEvenPaidStatus] = useState<Record<number, boolean>>({});

  // For Itemized Split - default to 2 comensales (not 3)
  const [personNames, setPersonNames] = useState<string[]>([
    'Comensal 1',
    'Comensal 2'
  ]);
  const [itemAssignments, setItemAssignments] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    order.items.forEach((item, idx) => {
      map[item.id] = idx % 2;
    });
    return map;
  });
  const [itemizedTipPercents, setItemizedTipPercents] = useState<Record<number, number>>({
    0: 15,
    1: 15,
    2: 15,
    3: 15
  });
  const [itemizedPaymentMethods, setItemizedPaymentMethods] = useState<Record<number, PaymentMethod>>({
    0: 'cash',
    1: 'pos_card',
    2: 'spei'
  });
  const [itemizedPaidStatus, setItemizedPaidStatus] = useState<Record<number, boolean>>({});

  // QR Modal viewer state
  const [isQrViewerOpen, setIsQrViewerOpen] = useState<boolean>(false);
  const [copiedClabe, setCopiedClabe] = useState<boolean>(false);

  const subtotal = order.items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);

  const handleCopyClabe = () => {
    navigator.clipboard?.writeText('012180015893247891');
    setCopiedClabe(true);
    setTimeout(() => setCopiedClabe(false), 2500);
  };

  // Helper to compile current split configuration
  const buildSplitData = (): SplitBillData => {
    const persons: SplitPersonPayment[] = [];

    if (splitMode === 'even') {
      const perPersonSubtotal = Number((subtotal / splitCount).toFixed(2));
      for (let i = 0; i < splitCount; i++) {
        const tipPct = evenTipPercents[i] ?? 15;
        const tipAmt = Number(((perPersonSubtotal * tipPct) / 100).toFixed(2));
        const total = Number((perPersonSubtotal + tipAmt).toFixed(2));
        persons.push({
          id: `person-${i + 1}`,
          personName: `Comensal ${i + 1}`,
          assignedItemIds: order.items.map((it) => it.id),
          subtotal: perPersonSubtotal,
          tipPercentage: tipPct,
          tipAmount: tipAmt,
          total,
          paymentMethod: evenPaymentMethods[i] || 'cash',
          isPaid: !!evenPaidStatus[i]
        });
      }
    } else {
      // By items - only include persons who actually have dishes assigned (> 0 payment)
      personNames.forEach((name, pIdx) => {
        const assignedItems = order.items.filter((it) => itemAssignments[it.id] === pIdx);
        const pSubtotal = assignedItems.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);
        // Exclude persons with 0 assigned items so tickets never show a 3rd/unpaid person with 0
        if (pSubtotal > 0 || personNames.length === 1) {
          const tipPct = itemizedTipPercents[pIdx] ?? 15;
          const tipAmt = Number(((pSubtotal * tipPct) / 100).toFixed(2));
          const total = Number((pSubtotal + tipAmt).toFixed(2));
          persons.push({
            id: `person-${pIdx + 1}`,
            personName: name,
            assignedItemIds: assignedItems.map((it) => it.id),
            subtotal: pSubtotal,
            tipPercentage: tipPct,
            tipAmount: tipAmt,
            total,
            paymentMethod: itemizedPaymentMethods[pIdx] || 'cash',
            isPaid: !!itemizedPaidStatus[pIdx]
          });
        }
      });
    }

    return {
      mode: splitMode,
      splitCount: splitMode === 'even' ? splitCount : persons.length,
      persons
    };
  };

  // Finalize and register split
  const handleFinalize = () => {
    const payload = buildSplitData();
    onConfirmSplitPayment(payload);
  };

  // Open QR Codes Viewer
  const handleOpenQrCodes = () => {
    setIsQrViewerOpen(true);
  };

  const currentSplitData = buildSplitData();
  const allPaid = currentSplitData.persons.every((p) => p.isPaid);
  const paidCount = currentSplitData.persons.filter((p) => p.isPaid).length;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
        <div className="bg-white text-[#403F3F] rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-stone-200">
          
          {/* Header */}
          <div className="bg-[#FAF8F5] p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#1400B9]/10 flex items-center justify-center text-[#1400B9]">
                <Divide className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-[#1400B9]/10 text-[#1400B9] px-2 py-0.5 rounded-full">
                    Módulo de Cobro Dividido
                  </span>
                  <span className="text-xs text-stone-500 font-bold">{order.tableNumber}</span>
                  {('orderNumber' in order && order.orderNumber) && (
                    <span className="text-xs font-bold text-stone-600 bg-stone-200/70 px-2 py-0.5 rounded-md">
                      Turno #{order.orderNumber}
                    </span>
                  )}
                </div>
                <h2 className="font-serif font-black text-lg text-[#403F3F] mt-0.5">
                  División de Cuenta, QR & Propinas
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

          {/* Modal Scrollable Body */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
            
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-2 bg-stone-100 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setSplitMode('even')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
                  splitMode === 'even'
                    ? 'bg-white text-[#1400B9] shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>1. Partes Iguales ({splitCount} personas)</span>
              </button>

              <button
                type="button"
                onClick={() => setSplitMode('by_items')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
                  splitMode === 'by_items'
                    ? 'bg-white text-[#1400B9] shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Divide className="w-4 h-4" />
                <span>2. Por Platillos / Comensal</span>
              </button>
            </div>

            {/* Subtotal Banner & Quick Action Highlights */}
            <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                  Total de la Comanda:
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif font-black text-2xl text-[#1400B9]">
                    ${subtotal.toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-stone-600">MXN</span>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleOpenQrCodes}
                  className="flex-1 sm:flex-none px-3.5 py-2 bg-white hover:bg-stone-50 border border-[#1400B9]/30 text-[#1400B9] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition cursor-pointer"
                >
                  <QrCode className="w-4 h-4 text-[#1400B9]" />
                  <span>Ver QRs CoDi / SPEI</span>
                </button>
                <div className="text-right pl-2 border-l border-stone-200 hidden sm:block">
                  <span className="text-[10px] text-stone-500 block">Cobrados:</span>
                  <span className="text-xs font-extrabold text-stone-800">
                    {paidCount} de {currentSplitData.persons.length}
                  </span>
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* MODE 1: EVEN SPLIT (PARTES IGUALES) */}
            {/* ========================================================================= */}
            {splitMode === 'even' && (
              <div className="space-y-4">
                
                {/* Quick Split Counter */}
                <div className="flex items-center justify-between bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                  <span className="text-xs font-black uppercase text-stone-700">
                    Número de Personas a Dividir:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[2, 3, 4, 5, 6].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setSplitCount(num)}
                        className={`w-9 h-9 rounded-xl text-xs font-black transition ${
                          splitCount === num
                            ? 'bg-[#1400B9] text-white shadow-xs'
                            : 'bg-white text-stone-700 border border-stone-300 hover:bg-stone-100'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Individual Cards for each person */}
                <div className="space-y-3">
                  {Array.from({ length: splitCount }).map((_, idx) => {
                    const personSubtotal = subtotal / splitCount;
                    const currentTipPct = evenTipPercents[idx] ?? 15;
                    const currentTipAmt = (personSubtotal * currentTipPct) / 100;
                    const personTotal = personSubtotal + currentTipAmt;
                    const currentMethod = evenPaymentMethods[idx] || 'cash';
                    const isPaid = !!evenPaidStatus[idx];

                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border transition space-y-3 ${
                          isPaid
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : 'bg-white border-stone-200 hover:border-stone-300 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-[#1400B9] text-white font-black text-xs flex items-center justify-center shadow-xs">
                              {idx + 1}
                            </div>
                            <div>
                              <span className="font-bold text-xs text-[#403F3F]">
                                Comensal {idx + 1}
                              </span>
                              <span className="text-[10px] text-stone-500 block">
                                Base: ${personSubtotal.toFixed(2)} MXN
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="text-right">
                              <span className="text-[10px] uppercase font-bold text-stone-500 block">
                                Total a Pagar:
                              </span>
                              <span className="font-mono font-black text-sm text-[#1400B9]">
                                ${personTotal.toFixed(2)} MXN
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Tip Selector */}
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100 text-xs">
                          <span className="text-[10px] font-bold text-stone-500">Propina:</span>
                          <div className="flex items-center gap-1">
                            {[0, 10, 15, 20].map((pct) => (
                              <button
                                type="button"
                                key={pct}
                                onClick={() =>
                                  setEvenTipPercents((prev) => ({ ...prev, [idx]: pct }))
                                }
                                className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border transition ${
                                  currentTipPct === pct
                                    ? 'bg-[#1400B9] text-white border-[#1400B9]'
                                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                                }`}
                              >
                                {pct === 0 ? 'Sin Propina' : `${pct}%`}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Payment Method & Checkbox */}
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100">
                          <div className="flex items-center gap-1">
                            {[
                              { id: 'cash', label: 'Efectivo', icon: DollarSign },
                              { id: 'pos_card', label: 'Tarjeta', icon: CreditCard },
                              { id: 'spei', label: 'SPEI / QR', icon: QrCode }
                            ].map((m) => {
                              const Icon = m.icon;
                              return (
                                <button
                                  type="button"
                                  key={m.id}
                                  onClick={() =>
                                    setEvenPaymentMethods((prev) => ({
                                      ...prev,
                                      [idx]: m.id as PaymentMethod
                                    }))
                                  }
                                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1 transition ${
                                    currentMethod === m.id
                                      ? 'bg-stone-900 text-white border-stone-900'
                                      : 'bg-stone-50 text-stone-600 border-stone-200'
                                  }`}
                                >
                                  <Icon className="w-3 h-3" />
                                  <span>{m.label}</span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {/* Mark Paid Toggle */}
                            <button
                              type="button"
                              onClick={() =>
                                setEvenPaidStatus((prev) => ({ ...prev, [idx]: !isPaid }))
                              }
                              className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold flex items-center gap-1 border transition ${
                                isPaid
                                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                  : 'bg-stone-100 text-stone-600 border-stone-300 hover:bg-stone-200'
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{isPaid ? 'Cobrado ✓' : 'Marcar'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* MODE 2: BY ITEMS (POR PLATILLOS) */}
            {/* ========================================================================= */}
            {splitMode === 'by_items' && (
              <div className="space-y-4">
                
                {/* Header to manage comensales */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-stone-700">
                    Asignar Platillos por Comensal:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPersonNames((prev) => [...prev, `Comensal ${prev.length + 1}`])
                    }
                    className="text-xs font-bold text-[#1400B9] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Agregar Comensal</span>
                  </button>
                </div>

                {/* Items assignment list */}
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {order.items.map((item) => {
                    const assignedTo = itemAssignments[item.id] ?? 0;
                    return (
                      <div
                        key={item.id}
                        className="p-3 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between text-xs gap-3"
                      >
                        <div className="flex-1">
                          <span className="font-bold text-[#403F3F] block">
                            {item.quantity}x {item.productName}
                          </span>
                          <span className="text-[10px] text-stone-500 font-mono">
                            ${(item.unitPrice * item.quantity).toFixed(2)} MXN
                          </span>
                        </div>

                        {/* Dropdown / Selector of Person */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[10px] text-stone-500 font-bold">Paga:</span>
                          <select
                            value={assignedTo}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setItemAssignments((prev) => ({ ...prev, [item.id]: val }));
                            }}
                            className="bg-white border border-stone-300 text-xs font-bold text-[#1400B9] rounded-xl px-2 py-1 focus:ring-2 focus:ring-[#1400B9] focus:outline-none"
                          >
                            {personNames.map((name, pIdx) => (
                              <option key={pIdx} value={pIdx}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Summary per Person */}
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <span className="text-xs font-black uppercase text-stone-700 block">
                    Resumen de Cobro por Comensal:
                  </span>
                  {personNames.map((name, pIdx) => {
                    const assignedItems = order.items.filter((it) => itemAssignments[it.id] === pIdx);
                    const pSubtotal = assignedItems.reduce(
                      (acc, it) => acc + it.unitPrice * it.quantity,
                      0
                    );
                    const currentTipPct = itemizedTipPercents[pIdx] ?? 15;
                    const currentTipAmt = (pSubtotal * currentTipPct) / 100;
                    const pTotal = pSubtotal + currentTipAmt;
                    const isPaid = !!itemizedPaidStatus[pIdx];

                    return (
                      <div
                        key={pIdx}
                        className={`p-3.5 rounded-2xl border transition space-y-2 text-xs ${
                          isPaid ? 'bg-emerald-50/80 border-emerald-300' : 'bg-white border-stone-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#403F3F]">{name}</span>
                            <span className={`text-[10px] ${assignedItems.length === 0 ? 'text-amber-600 font-semibold' : 'text-stone-500'}`}>
                              ({assignedItems.length === 0 ? 'Sin platillos asignados' : `${assignedItems.length} platillos`})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-sm text-[#1400B9]">
                              ${pTotal.toFixed(2)} MXN
                            </span>
                            {personNames.length > 2 && (
                              <button
                                type="button"
                                onClick={() => {
                                  // Remove person and reassign items to person 0
                                  setPersonNames((prev) => prev.filter((_, idx) => idx !== pIdx));
                                  setItemAssignments((prev) => {
                                    const next: Record<string, number> = {};
                                    Object.entries(prev).forEach(([itemId, rawIdx]) => {
                                      const assignedIdx = Number(rawIdx);
                                      if (assignedIdx === pIdx) {
                                        next[itemId] = 0;
                                      } else if (assignedIdx > pIdx) {
                                        next[itemId] = assignedIdx - 1;
                                      } else {
                                        next[itemId] = assignedIdx;
                                      }
                                    });
                                    return next;
                                  });
                                }}
                                className="p-1 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                                title="Eliminar este comensal"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Tip Buttons & Paid */}
                        <div className="flex items-center justify-between gap-1 text-[10px]">
                          <div className="flex items-center gap-1">
                            <span className="text-stone-500 font-bold">Propina:</span>
                            {[0, 10, 15, 20].map((pct) => (
                              <button
                                type="button"
                                key={pct}
                                onClick={() =>
                                  setItemizedTipPercents((prev) => ({ ...prev, [pIdx]: pct }))
                                }
                                className={`px-2 py-0.5 rounded-lg font-bold border transition ${
                                  currentTipPct === pct
                                    ? 'bg-[#1400B9] text-white border-[#1400B9]'
                                    : 'bg-stone-50 text-stone-600 border-stone-200'
                                }`}
                              >
                                {pct === 0 ? '0%' : `${pct}%`}
                              </button>
                            ))}
                          </div>

                          {/* Paid Toggle */}
                          <button
                            type="button"
                            onClick={() =>
                              setItemizedPaidStatus((prev) => ({ ...prev, [pIdx]: !isPaid }))
                            }
                            className={`px-2 py-0.5 rounded-lg font-bold border transition ${
                              isPaid
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-stone-100 text-stone-600 border-stone-300'
                            }`}
                          >
                            {isPaid ? 'Cobrado ✓' : 'Marcar'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* SPEI Info Card */}
            <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-stone-200 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-stone-800 block">Datos Bancarios para Transferencia / SPEI:</span>
                <span className="text-[10px] text-stone-500 font-mono">
                  CLABE: 012 180 0158932478 9 • BBVA • Dominica Brunch
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyClabe}
                className="px-2.5 py-1 bg-white hover:bg-stone-100 border border-stone-300 rounded-xl font-bold text-stone-700 text-[10px] flex items-center gap-1 transition cursor-pointer"
              >
                {copiedClabe ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedClabe ? 'Copiada' : 'Copiar CLABE'}</span>
              </button>
            </div>

          </div>

          {/* Modal Footer with Clear Actions */}
          <div className="p-4 sm:p-5 bg-[#FAF8F5] border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-2xl font-bold text-xs transition"
            >
              Cancelar
            </button>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
              {/* Button: Sacar QR de Cobro */}
              <button
                type="button"
                onClick={handleOpenQrCodes}
                className="flex-1 sm:flex-none px-4 py-3 bg-white hover:bg-stone-50 text-[#1400B9] border-2 border-[#1400B9] rounded-2xl font-black text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>Sacar QR de Cobro</span>
              </button>

              {/* Button: Confirmar División y Proceder al Cobro */}
              <button
                type="button"
                onClick={handleFinalize}
                className="flex-1 sm:flex-none px-6 py-3 bg-[#1400B9] hover:bg-[#0f008c] text-white rounded-2xl font-black text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar & Imprimir Ticket</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* QR Codes Modal */}
      {isQrViewerOpen && (
        <SplitQrModal
          tableNumber={order.tableNumber}
          orderNumber={'orderNumber' in order ? order.orderNumber : undefined}
          splitData={currentSplitData}
          onClose={() => setIsQrViewerOpen(false)}
          onProceedToPrint={() => {
            setIsQrViewerOpen(false);
            handleFinalize();
          }}
        />
      )}
    </>
  );
};
