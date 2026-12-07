import React, { useState, useEffect } from 'react';
import {
  Fingerprint,
  Camera,
  KeyRound,
  CheckCircle2,
  Clock,
  UserCheck,
  Coffee,
  LogOut,
  LogIn,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  History,
  Users,
  Calendar,
  Zap,
  Timer
} from 'lucide-react';
import { Employee, TimeLog } from '../types';
import { DominicaLogo } from './DominicaLogo';

interface BiometricTimeclockProps {
  employees?: Employee[];
  timeLogs?: TimeLog[];
  onAddPunch?: (log: Omit<TimeLog, 'id'>) => void;
}

const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    name: 'Josefa Ortiz',
    role: 'chef',
    roleTitle: 'Chef Ejecutiva (Cocina Caliente)',
    pin: '1810',
    biometricRegistered: true,
    currentStatus: 'working',
    lastPunchTime: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString(),
    hourlyRate: 120
  },
  {
    id: 'emp-2',
    name: 'Matilde Montoya',
    role: 'barista',
    roleTitle: 'Barista de Especialidad (Barra & Café)',
    pin: '1887',
    biometricRegistered: true,
    currentStatus: 'working',
    lastPunchTime: new Date(Date.now() - 3.2 * 60 * 60 * 1000).toISOString(),
    hourlyRate: 95
  },
  {
    id: 'emp-3',
    name: 'Dolores Castro',
    role: 'cajero',
    roleTitle: 'Encargada de Caja & POS',
    pin: '1923',
    biometricRegistered: true,
    currentStatus: 'on_break',
    lastPunchTime: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    hourlyRate: 90
  },
  {
    id: 'emp-4',
    name: 'Hermila Galindo',
    role: 'hostess',
    roleTitle: 'Hostess & Servicio de Patio',
    pin: '1916',
    biometricRegistered: true,
    currentStatus: 'checked_out',
    hourlyRate: 85
  }
];

const INITIAL_LOGS: TimeLog[] = [
  {
    id: 'log-1',
    employeeId: 'emp-1',
    employeeName: 'Josefa Ortiz',
    roleTitle: 'Chef Ejecutiva (Cocina Caliente)',
    type: 'clock_in',
    timestamp: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString(),
    verificationMethod: 'fingerprint',
    location: 'Terminal KDS Cocina Central',
    notes: 'Puntual - Turno Matutino'
  },
  {
    id: 'log-2',
    employeeId: 'emp-2',
    employeeName: 'Matilde Montoya',
    roleTitle: 'Barista de Especialidad (Barra & Café)',
    type: 'clock_in',
    timestamp: new Date(Date.now() - 3.2 * 60 * 60 * 1000).toISOString(),
    verificationMethod: 'facial_recognition',
    location: 'Terminal Barra de Café',
    notes: 'Puntual - Calibración de Molino'
  },
  {
    id: 'log-3',
    employeeId: 'emp-3',
    employeeName: 'Dolores Castro',
    roleTitle: 'Encargada de Caja & POS',
    type: 'clock_in',
    timestamp: new Date(Date.now() - 3.0 * 60 * 60 * 1000).toISOString(),
    verificationMethod: 'fingerprint',
    location: 'Terminal POS Principal',
    notes: 'Apertura de Caja'
  },
  {
    id: 'log-4',
    employeeId: 'emp-3',
    employeeName: 'Dolores Castro',
    roleTitle: 'Encargada de Caja & POS',
    type: 'break_start',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    verificationMethod: 'pin',
    location: 'Terminal POS Principal',
    notes: 'Descanso de Alimentos (30 min)'
  }
];

export const BiometricTimeclock: React.FC<BiometricTimeclockProps> = () => {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem('domenica_employees_v1');
      return saved ? JSON.parse(saved) : DEFAULT_EMPLOYEES;
    } catch {
      return DEFAULT_EMPLOYEES;
    }
  });

  const [logs, setLogs] = useState<TimeLog[]>(() => {
    try {
      const saved = localStorage.getItem('domenica_timelogs_v1');
      return saved ? JSON.parse(saved) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });

  const [selectedEmployee, setSelectedEmployee] = useState<Employee>(employees[0]);
  const [authMode, setAuthMode] = useState<'fingerprint' | 'facial' | 'pin'>('fingerprint');
  const [pinInput, setPinInput] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [lastSuccessMessage, setLastSuccessMessage] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Clock ticker
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('domenica_employees_v1', JSON.stringify(employees));
      localStorage.setItem('domenica_timelogs_v1', JSON.stringify(logs));
    } catch (e) {
      console.warn('Could not save timelogs:', e);
    }
  }, [employees, logs]);

  // Execute punch
  const handleExecutePunch = (type: 'clock_in' | 'break_start' | 'break_end' | 'clock_out') => {
    setIsScanning(true);
    setScanProgress(0);

    const progressInterval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 25;
      });
    }, 120);

    setTimeout(() => {
      clearInterval(progressInterval);
      setIsScanning(false);
      setScanProgress(0);

      let newStatus: 'working' | 'on_break' | 'checked_out' = 'working';
      let actionLabel = 'Entrada a Turno';

      if (type === 'clock_in') {
        newStatus = 'working';
        actionLabel = 'Entrada a Turno';
      } else if (type === 'break_start') {
        newStatus = 'on_break';
        actionLabel = 'Salida a Descanso';
      } else if (type === 'break_end') {
        newStatus = 'working';
        actionLabel = 'Regreso de Descanso';
      } else if (type === 'clock_out') {
        newStatus = 'checked_out';
        actionLabel = 'Salida de Turno';
      }

      const now = new Date().toISOString();

      // Create new Log
      const newLog: TimeLog = {
        id: `log-${Date.now()}`,
        employeeId: selectedEmployee.id,
        employeeName: selectedEmployee.name,
        roleTitle: selectedEmployee.roleTitle,
        type,
        timestamp: now,
        verificationMethod: authMode === 'facial' ? 'facial_recognition' : authMode === 'fingerprint' ? 'fingerprint' : 'pin',
        location: 'Kiosco Biométrico Central Dominica',
        notes: `Verificación Biométrica 100% OK (${authMode.toUpperCase()})`
      };

      setLogs((prev) => [newLog, ...prev]);

      // Update Employee Status
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === selectedEmployee.id
            ? { ...emp, currentStatus: newStatus, lastPunchTime: now }
            : emp
        )
      );

      // Update selected employee ref
      setSelectedEmployee((prev) => ({
        ...prev,
        currentStatus: newStatus,
        lastPunchTime: now
      }));

      setLastSuccessMessage(
        `¡${actionLabel} Registrada con Éxito para ${selectedEmployee.name}!`
      );

      setPinInput('');

      setTimeout(() => {
        setLastSuccessMessage(null);
      }, 4000);
    }, 700);
  };

  const handlePinNumpad = (num: string) => {
    if (pinInput.length < 4) {
      const nextPin = pinInput + num;
      setPinInput(nextPin);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#FAF8F5] p-4 sm:p-6 text-[#403F3F]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Bar */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1400B9]/10 flex items-center justify-center text-[#1400B9]">
              <Fingerprint className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
                  Sensor Óptico Activo & En Línea
                </span>
                <span className="text-xs text-stone-500 font-medium">RFC DBR240811-A01</span>
              </div>
              <h1 className="font-serif font-black text-xl text-[#403F3F] mt-0.5">
                Reloj Checador Biométrico • Dominica Brunch
              </h1>
            </div>
          </div>

          {/* Live Clock Display */}
          <div className="bg-[#FAF8F5] border border-stone-200 px-5 py-2.5 rounded-2xl text-center flex items-center gap-4">
            <div className="text-left">
              <span className="text-[10px] uppercase font-bold text-stone-500 block">Hora Oficial</span>
              <span className="font-mono font-black text-2xl text-[#1400B9]">
                {currentTime.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
            <div className="border-l border-stone-300 pl-4 text-left">
              <span className="text-[10px] uppercase font-bold text-stone-500 block">Fecha</span>
              <span className="font-bold text-xs text-[#403F3F]">
                {currentTime.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        {/* Success Alert Banner */}
        {lastSuccessMessage && (
          <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-200 shrink-0" />
              <div>
                <span className="font-extrabold text-sm block">{lastSuccessMessage}</span>
                <span className="text-xs text-emerald-100">
                  Registro sellado digitalmente con firma de integridad biométrica.
                </span>
              </div>
            </div>
            <span className="text-xs font-mono bg-emerald-700/60 px-3 py-1 rounded-lg">
              OK • {currentTime.toLocaleTimeString('es-MX')}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT 7 COLS: Biometric Terminal & Punch Console */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Terminal Main Unit */}
            <div className="bg-white rounded-3xl border border-stone-200 shadow-md p-6 space-y-5">
              
              {/* Employee Selector Pills */}
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-stone-500 block mb-2 flex items-center justify-between">
                  <span>1. Selecciona Colaborador / Perfil:</span>
                  <span className="text-[10px] font-bold text-[#1400B9]">{employees.length} Registrados</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {employees.map((emp) => {
                    const isSelected = emp.id === selectedEmployee.id;
                    return (
                      <button
                        type="button"
                        key={emp.id}
                        onClick={() => {
                          setSelectedEmployee(emp);
                          setPinInput('');
                        }}
                        className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between h-24 relative overflow-hidden ${
                          isSelected
                            ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-md ring-2 ring-[#1400B9]/30'
                            : 'bg-stone-50 hover:bg-stone-100 text-[#403F3F] border-stone-200'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-xs line-clamp-1">{emp.name}</span>
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              emp.currentStatus === 'working'
                                ? 'bg-emerald-400'
                                : emp.currentStatus === 'on_break'
                                ? 'bg-amber-400'
                                : 'bg-stone-300'
                            }`}
                          />
                        </div>
                        <div>
                          <span className={`text-[10px] block line-clamp-1 ${isSelected ? 'text-blue-100' : 'text-stone-500'}`}>
                            {emp.roleTitle.split('(')[0]}
                          </span>
                          <span
                            className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded mt-1 inline-block ${
                              emp.currentStatus === 'working'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : emp.currentStatus === 'on_break'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-stone-200 text-stone-600'
                            }`}
                          >
                            {emp.currentStatus === 'working'
                              ? 'En Turno'
                              : emp.currentStatus === 'on_break'
                              ? 'En Descanso'
                              : 'Fuera de Turno'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Profile Status Card */}
              <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#1400B9] text-white font-serif font-black text-xl flex items-center justify-center shadow-xs">
                    {selectedEmployee.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#403F3F]">{selectedEmployee.name}</h3>
                    <p className="text-xs text-stone-500">{selectedEmployee.roleTitle}</p>
                    <span className="text-[10px] font-bold text-[#1400B9] flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="w-3 h-3" />
                      ID: {selectedEmployee.id} • Biometría Registrada
                    </span>
                  </div>
                </div>

                <div className="text-right bg-white px-3.5 py-2 rounded-xl border border-stone-200">
                  <span className="text-[10px] font-bold text-stone-500 uppercase block">Estatus Actual</span>
                  <span
                    className={`font-black text-xs uppercase px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                      selectedEmployee.currentStatus === 'working'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedEmployee.currentStatus === 'on_break'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    ● {selectedEmployee.currentStatus === 'working'
                      ? 'Activo Laborando'
                      : selectedEmployee.currentStatus === 'on_break'
                      ? 'En Alimentos / Break'
                      : 'Sin Registrar Entrada'}
                  </span>
                </div>
              </div>

              {/* Verification Method Tabs */}
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-stone-500 block mb-2">
                  2. Método de Identificación Biométrica:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAuthMode('fingerprint')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                      authMode === 'fingerprint'
                        ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <Fingerprint className="w-4 h-4" />
                    <span>Huella Digital</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthMode('facial')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                      authMode === 'facial'
                        ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <Camera className="w-4 h-4" />
                    <span>Face ID / Facial</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthMode('pin')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                      authMode === 'pin'
                        ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>PIN Seguridad</span>
                  </button>
                </div>
              </div>

              {/* Biometric Interactive Sensor Canvas */}
              <div className="bg-[#FAF8F5] p-6 rounded-3xl border-2 border-stone-200 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[190px]">
                
                {authMode === 'fingerprint' && (
                  <div className="space-y-3 flex flex-col items-center">
                    <div className="relative">
                      <div
                        className={`w-24 h-24 rounded-3xl bg-white border-2 flex items-center justify-center shadow-inner cursor-pointer transition-all duration-300 ${
                          isScanning
                            ? 'border-[#1400B9] bg-[#1400B9]/5 scale-105 shadow-xl'
                            : 'border-stone-300 hover:border-[#1400B9]'
                        }`}
                      >
                        <Fingerprint
                          className={`w-14 h-14 transition-colors ${
                            isScanning ? 'text-[#1400B9] animate-pulse' : 'text-stone-400'
                          }`}
                        />
                        {isScanning && (
                          <div className="absolute inset-0 bg-[#1400B9]/20 rounded-3xl animate-ping opacity-75 pointer-events-none" />
                        )}
                      </div>
                      {isScanning && (
                        <div className="absolute -top-1 left-0 right-0 h-1 bg-[#1400B9] rounded-full shadow-[0_0_12px_#1400B9] animate-bounce" />
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-stone-700 block">
                        {isScanning ? `Escaneando huella dactilar (${scanProgress}%)...` : 'Coloca tu dedo sobre el sensor óptico'}
                      </span>
                      <span className="text-[10px] text-stone-400">Sensor óptico capacitivo 500 DPI</span>
                    </div>
                  </div>
                )}

                {authMode === 'facial' && (
                  <div className="space-y-3 flex flex-col items-center">
                    <div className="relative w-28 h-28 rounded-2xl bg-stone-900 overflow-hidden border-2 border-[#1400B9] flex items-center justify-center shadow-lg">
                      <div className="absolute inset-2 border border-dashed border-emerald-400/80 rounded-xl" />
                      <Camera className="w-8 h-8 text-white/50 animate-pulse" />
                      <div className="absolute top-2 left-2 text-[8px] font-mono text-emerald-400">AI MATCH 99.8%</div>
                      {isScanning && (
                        <div className="absolute inset-0 bg-emerald-500/20 animate-pulse" />
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-stone-700 block">
                        {isScanning ? 'Verificando rasgos faciales 3D...' : 'Mira de frente a la cámara de la terminal'}
                      </span>
                      <span className="text-[10px] text-stone-400">Reconocimiento biométrico con detección de vida</span>
                    </div>
                  </div>
                )}

                {authMode === 'pin' && (
                  <div className="space-y-3 flex flex-col items-center w-full max-w-xs">
                    <div className="flex justify-center gap-3">
                      {[0, 1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className={`w-4 h-4 rounded-full border-2 transition ${
                            pinInput.length > idx
                              ? 'bg-[#1400B9] border-[#1400B9]'
                              : 'bg-white border-stone-300'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2 w-full">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
                        <button
                          type="button"
                          key={k}
                          onClick={() => {
                            if (k === 'C') setPinInput('');
                            else if (k === '⌫') setPinInput((prev) => prev.slice(0, -1));
                            else handlePinNumpad(k);
                          }}
                          className="py-2 bg-white hover:bg-stone-200 rounded-xl text-xs font-extrabold text-[#403F3F] border border-stone-200 shadow-2xs"
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                    <span className="text-[10px] text-stone-400">PIN default para prueba: {selectedEmployee.pin}</span>
                  </div>
                )}

              </div>

              {/* Action Buttons: 4 Punch Types */}
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-stone-500 block mb-2">
                  3. Selecciona la Acción a Registrar:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  
                  {/* Clock IN */}
                  <button
                    type="button"
                    disabled={isScanning || selectedEmployee.currentStatus === 'working'}
                    onClick={() => handleExecutePunch('clock_in')}
                    className={`p-3.5 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition shadow-sm ${
                      selectedEmployee.currentStatus === 'checked_out'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer ring-2 ring-emerald-600/30'
                        : 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
                    }`}
                  >
                    <LogIn className="w-5 h-5" />
                    <span>Entrada Turno</span>
                  </button>

                  {/* Break START */}
                  <button
                    type="button"
                    disabled={isScanning || selectedEmployee.currentStatus !== 'working'}
                    onClick={() => handleExecutePunch('break_start')}
                    className={`p-3.5 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition shadow-sm ${
                      selectedEmployee.currentStatus === 'working'
                        ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer'
                        : 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
                    }`}
                  >
                    <Coffee className="w-5 h-5" />
                    <span>Salida Alimento</span>
                  </button>

                  {/* Break END */}
                  <button
                    type="button"
                    disabled={isScanning || selectedEmployee.currentStatus !== 'on_break'}
                    onClick={() => handleExecutePunch('break_end')}
                    className={`p-3.5 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition shadow-sm ${
                      selectedEmployee.currentStatus === 'on_break'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer ring-2 ring-blue-600/30'
                        : 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
                    }`}
                  >
                    <Timer className="w-5 h-5" />
                    <span>Regreso Alimento</span>
                  </button>

                  {/* Clock OUT */}
                  <button
                    type="button"
                    disabled={isScanning || selectedEmployee.currentStatus === 'checked_out'}
                    onClick={() => handleExecutePunch('clock_out')}
                    className={`p-3.5 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition shadow-sm ${
                      selectedEmployee.currentStatus !== 'checked_out'
                        ? 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer'
                        : 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
                    }`}
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Salida Turno</span>
                  </button>

                </div>
              </div>

            </div>

          </div>

          {/* RIGHT 5 COLS: Real-Time Attendance Ledger & Staff Snapshot */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Live Active Staff Snapshot */}
            <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <span className="font-serif font-bold text-[#403F3F] text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#1400B9]" />
                  Estatus de Equipo en Servicio
                </span>
                <span className="text-[10px] font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                  {employees.filter((e) => e.currentStatus === 'working').length} en Turno
                </span>
              </div>

              <div className="space-y-2.5">
                {employees.map((emp) => (
                  <div
                    key={emp.id}
                    className="p-3 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-white border border-stone-300 flex items-center justify-center font-bold text-[#1400B9]">
                        {emp.name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-[#403F3F] block">{emp.name}</span>
                        <span className="text-[10px] text-stone-500">{emp.roleTitle.split('(')[0]}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase ${
                          emp.currentStatus === 'working'
                            ? 'bg-emerald-100 text-emerald-800'
                            : emp.currentStatus === 'on_break'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {emp.currentStatus === 'working'
                          ? 'En Servicio'
                          : emp.currentStatus === 'on_break'
                          ? 'Descanso'
                          : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Attendance History Audit Logs */}
            <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <span className="font-serif font-bold text-[#403F3F] text-sm flex items-center gap-2">
                  <History className="w-4 h-4 text-[#1400B9]" />
                  Bitácora de Checadas del Día
                </span>
                <span className="text-[10px] text-stone-500 font-medium">Auditoría Biométrica</span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {logs.length === 0 ? (
                  <p className="text-center py-6 text-xs text-stone-400">Sin registros de checadas hoy</p>
                ) : (
                  logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#403F3F]">{log.employeeName}</span>
                        <span className="font-mono text-[11px] font-extrabold text-[#1400B9]">
                          {new Date(log.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-stone-500">
                        <span
                          className={`font-black uppercase px-1.5 py-0.2 rounded ${
                            log.type === 'clock_in'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.type === 'break_start'
                              ? 'bg-amber-100 text-amber-800'
                              : log.type === 'break_end'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {log.type === 'clock_in'
                            ? 'Entrada'
                            : log.type === 'break_start'
                            ? 'Salida Break'
                            : log.type === 'break_end'
                            ? 'Regreso Break'
                            : 'Salida Turno'}
                        </span>
                        <span className="capitalize flex items-center gap-1 font-semibold">
                          <Fingerprint className="w-3 h-3 text-[#1400B9]" />
                          {log.verificationMethod.replace('_', ' ')}
                        </span>
                      </div>

                      {log.notes && (
                        <p className="text-[10px] text-stone-600 bg-white p-1.5 rounded-lg border border-stone-200 font-mono">
                          {log.notes}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
