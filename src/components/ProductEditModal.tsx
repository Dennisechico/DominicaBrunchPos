import React, { useState, useEffect, useRef } from 'react';
import { Product, Category, OptionGroup, KitchenStation, AreaDestino, PrintStation } from '../types';
import {
  X,
  Upload,
  Image as ImageIcon,
  Check,
  Tag,
  Plus,
  Trash2,
  DollarSign,
  Layers,
  Sparkles,
  Camera,
  RefreshCw
} from 'lucide-react';

interface ProductEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null; // If null, create mode; if provided, edit mode
  categories: Category[];
  onSave: (productData: Omit<Product, 'id'> & { id?: string }) => void;
}

interface DraftOption {
  id: string;
  name: string;
  priceExtra: number;
}

interface DraftOptionGroup {
  id: string;
  name: string;
  required: boolean;
  options: DraftOption[];
}

const PRESET_GALLERY = [
  { label: 'Waffles Belgas con Frutos Rojos', url: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=800&auto=format&fit=crop&q=80' },
  { label: 'Sandwich Masa Madre & Serrano', url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&auto=format&fit=crop&q=80' },
  { label: 'Chilaquiles Verdes Tatemados', url: 'https://images.unsplash.com/photo-1640719028782-9334b08227a2?w=800&auto=format&fit=crop&q=80' },
  { label: 'Toast de Aguacate & Huevo Poché', url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&auto=format&fit=crop&q=80' },
  { label: 'Chai Latte Tradicional', url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&auto=format&fit=crop&q=80' },
  { label: 'Cappuccino de Especialidad', url: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=800&auto=format&fit=crop&q=80' },
  { label: 'Baguette Serrano & Manchego', url: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&auto=format&fit=crop&q=80' },
  { label: 'Hot Cakes Esponjosos', url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=800&auto=format&fit=crop&q=80' }
];

export const ProductEditModal: React.FC<ProductEditModalProps> = ({
  isOpen,
  onClose,
  product,
  categories,
  onSave
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('150');
  const [cost, setCost] = useState('42');
  const [packagingCost, setPackagingCost] = useState('3.50');
  const [indirectCostPercent, setIndirectCostPercent] = useState('5.0');
  const [station, setStation] = useState<PrintStation>('kitchen');
  const [areaDestino, setAreaDestino] = useState<AreaDestino>('cocina');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_GALLERY[0].url);
  const [engineeringCategory, setEngineeringCategory] = useState<'Estrella' | 'Caballo de Batalla' | 'Rompecabezas' | 'Perro'>('Estrella');
  const [isActive, setIsActive] = useState(true);

  // Extras / Options groups
  const [optionGroups, setOptionGroups] = useState<DraftOptionGroup[]>([]);
  const [isExtrasExpanded, setIsExtrasExpanded] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageSourceMode, setImageSourceMode] = useState<'upload' | 'preset' | 'url'>('upload');

  const isEditing = Boolean(product);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setCategoryId(product.categoryId);
      setPrice(product.price.toString());
      setCost(product.cost.toString());
      setPackagingCost((product.packagingCost ?? 3.50).toString());
      setIndirectCostPercent((product.indirectCostPercent ?? 5.0).toString());
      setStation(product.station || 'kitchen');
      setAreaDestino(product.area_destino || (product.station === 'kitchen' ? 'cocina' : 'barra'));
      setDescription(product.description || '');
      setImageUrl(product.imageUrl || PRESET_GALLERY[0].url);
      setEngineeringCategory(product.engineeringCategory || 'Estrella');
      setIsActive(product.isActive !== false);

      if (product.optionGroups && product.optionGroups.length > 0) {
        setOptionGroups(
          product.optionGroups.map((g) => ({
            id: g.id,
            name: g.name,
            required: g.required,
            options: g.options.map((o) => ({
              id: o.id,
              name: o.name,
              priceExtra: o.priceExtra
            }))
          }))
        );
        setIsExtrasExpanded(true);
      } else {
        setOptionGroups([]);
        setIsExtrasExpanded(false);
      }
    } else {
      // Create mode defaults
      setName('');
      setCategoryId(categories[0]?.id || 'cat-dulces');
      setPrice('150');
      setCost('42');
      setPackagingCost('3.50');
      setIndirectCostPercent('5.0');
      setStation('kitchen');
      setAreaDestino('cocina');
      setDescription('');
      setImageUrl(PRESET_GALLERY[0].url);
      setEngineeringCategory('Estrella');
      setIsActive(true);
      setOptionGroups([]);
      setIsExtrasExpanded(false);
    }
  }, [product, categories, isOpen]);

  if (!isOpen) return null;

  // Process user uploaded photo (converts & compresses via canvas to DataURL)
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).');
      return;
    }

    setIsUploadingImage(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Optimize canvas scale (max 1000px width/height)
        const maxDim = 1000;
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setImageUrl(dataUrl);
        }
        setIsUploadingImage(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleAddOptionGroup = () => {
    const newGroup: DraftOptionGroup = {
      id: `og-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: '',
      required: false,
      options: [{ id: `opt-${Date.now()}-1`, name: '', priceExtra: 0 }]
    };
    setOptionGroups((prev) => [...prev, newGroup]);
    setIsExtrasExpanded(true);
  };

  const handleRemoveOptionGroup = (groupId: string) => {
    setOptionGroups((prev) => prev.filter((g) => g.id !== groupId));
  };

  const handleAddOptionToGroup = (groupId: string) => {
    setOptionGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              options: [
                ...g.options,
                { id: `opt-${Date.now()}-${Math.floor(Math.random() * 1000)}`, name: '', priceExtra: 0 }
              ]
            }
          : g
      )
    );
  };

  const handleRemoveOptionFromGroup = (groupId: string, optId: string) => {
    setOptionGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, options: g.options.filter((o) => o.id !== optId) }
          : g
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Por favor ingresa el nombre del platillo.');
      return;
    }

    const priceNum = parseFloat(price) || 0;
    if (priceNum <= 0) {
      alert('Por favor ingresa un precio de venta mayor a $0.');
      return;
    }

    const costNum = parseFloat(cost) || 0;
    const pkgCostNum = parseFloat(packagingCost) || 3.50;
    const indirectPctNum = parseFloat(indirectCostPercent) || 5.0;

    // Clean options
    const cleanedOptionGroups: OptionGroup[] = optionGroups
      .map((g) => ({
        id: g.id,
        name: g.name.trim() || 'Opciones',
        required: Boolean(g.required),
        options: g.options
          .filter((o) => o.name.trim().length > 0)
          .map((o) => ({
            id: o.id,
            name: o.name.trim(),
            priceExtra: Number(o.priceExtra) || 0
          }))
      }))
      .filter((g) => g.options.length > 0);

    const productData: Omit<Product, 'id'> & { id?: string } = {
      ...(product ? { id: product.id } : {}),
      name: name.trim(),
      categoryId: categoryId || categories[0]?.id || 'cat-dulces',
      price: priceNum,
      cost: costNum,
      packagingCost: pkgCostNum,
      indirectCostPercent: indirectPctNum,
      station,
      area_destino: areaDestino,
      description: description.trim() || 'Platillo artesanal de autor para Dominica Brunch.',
      imageUrl: imageUrl.trim() || PRESET_GALLERY[0].url,
      isActive,
      engineeringCategory,
      optionGroups: cleanedOptionGroups.length > 0 ? cleanedOptionGroups : undefined,
      recipe: product?.recipe || [],
      originalRecipe: product?.originalRecipe || product?.recipe || []
    };

    onSave(productData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl border border-stone-200 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-stone-200 flex justify-between items-center bg-[#FAF8F5]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#1400B9]/10 text-[#1400B9] flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-black text-lg text-stone-900">
                {isEditing ? `Editar Platillo: ${product?.name}` : 'Crear Nuevo Platillo'}
              </h3>
              <p className="text-xs text-stone-500">
                Configura precios, foto real terminada y detalles para la carta de Dominica Brunch
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1 text-xs">
          
          {/* PHOTO SECTION */}
          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-stone-900 flex items-center gap-1.5 uppercase tracking-wider">
                <ImageIcon className="w-4 h-4 text-[#1400B9]" />
                <span>Foto del Platillo Terminado</span>
              </label>

              {/* Source Switcher */}
              <div className="flex bg-stone-200/80 p-0.5 rounded-lg text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setImageSourceMode('upload')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    imageSourceMode === 'upload' ? 'bg-[#1400B9] text-white shadow-2xs' : 'text-stone-600'
                  }`}
                >
                  Subir Foto Real
                </button>
                <button
                  type="button"
                  onClick={() => setImageSourceMode('preset')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    imageSourceMode === 'preset' ? 'bg-[#1400B9] text-white shadow-2xs' : 'text-stone-600'
                  }`}
                >
                  Presets Brunch
                </button>
                <button
                  type="button"
                  onClick={() => setImageSourceMode('url')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    imageSourceMode === 'url' ? 'bg-[#1400B9] text-white shadow-2xs' : 'text-stone-600'
                  }`}
                >
                  URL Externa
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-center">
              {/* Preview Box */}
              <div className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-stone-300 bg-stone-200 shrink-0 relative group shadow-sm">
                <img
                  src={imageUrl}
                  alt="Vista previa"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = PRESET_GALLERY[0].url;
                  }}
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-bold">
                  Vista Previa
                </div>
              </div>

              {/* Input Area */}
              <div className="flex-1 space-y-2 w-full">
                {imageSourceMode === 'upload' && (
                  <div className="space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingImage}
                      className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-[#1400B9]/40 hover:border-[#1400B9] bg-[#1400B9]/5 hover:bg-[#1400B9]/10 text-[#1400B9] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{isUploadingImage ? 'Optimizando foto...' : 'Seleccionar o Tomar Foto desde Dispositivo'}</span>
                    </button>
                    <p className="text-[10px] text-stone-500">
                      Formatos compatibles: JPG, PNG, WebP. Se optimiza automáticamente para carga ultra-rápida.
                    </p>
                  </div>
                )}

                {imageSourceMode === 'preset' && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-stone-500 font-medium">Elige una imagen temática de alta definición:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-32 overflow-y-auto p-1 bg-white rounded-xl border border-stone-200">
                      {PRESET_GALLERY.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setImageUrl(p.url)}
                          className={`p-1 rounded-lg border text-left flex items-center gap-1.5 text-[10px] transition-all ${
                            imageUrl === p.url
                              ? 'border-[#1400B9] bg-[#1400B9]/10 font-bold text-[#1400B9]'
                              : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                          }`}
                        >
                          <img src={p.url} alt="" className="w-6 h-6 rounded-md object-cover" />
                          <span className="truncate">{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {imageSourceMode === 'url' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-600">URL Directa de Imagen:</label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://ejemplo.com/foto-platillo.jpg"
                      className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-[#1400B9] text-xs font-mono"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* BASIC PRODUCT DATA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-stone-800">Nombre del Platillo *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Waffles Belgas Artesanales"
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-[#1400B9] font-medium text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-stone-800">Categoría del Menú *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-[#1400B9] font-medium text-xs bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* PRICING & COST FIELDS */}
          <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-stone-200 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-stone-800 flex items-center gap-1">
                <span>Precio Venta *</span>
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 font-bold text-stone-400">$</span>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full pl-6 p-2 rounded-xl border border-stone-300 font-mono font-bold text-stone-900 bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-stone-800">Costo Insumos (FC)</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 font-bold text-stone-400">$</span>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full pl-6 p-2 rounded-xl border border-stone-300 font-mono font-semibold text-stone-700 bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-stone-800">Empaque / Servilleta</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 font-bold text-stone-400">$</span>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={packagingCost}
                  onChange={(e) => setPackagingCost(e.target.value)}
                  className="w-full pl-6 p-2 rounded-xl border border-stone-300 font-mono text-stone-700 bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-stone-800">% Costo Indirecto</label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={indirectCostPercent}
                  onChange={(e) => setIndirectCostPercent(e.target.value)}
                  className="w-full pr-6 p-2 rounded-xl border border-stone-300 font-mono text-stone-700 bg-white"
                />
                <span className="absolute right-2.5 top-2.5 font-bold text-stone-400">%</span>
              </div>
            </div>
          </div>

          {/* STATIONS & CLASSIFICATION */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-stone-800">Estación Impresión</label>
              <select
                value={station}
                onChange={(e) => {
                  const val = e.target.value as PrintStation;
                  setStation(val);
                  setAreaDestino(val === 'kitchen' ? 'cocina' : 'barra');
                }}
                className="w-full p-2.5 rounded-xl border border-stone-300 bg-white font-medium text-xs"
              >
                <option value="kitchen">Cocina Principal</option>
                <option value="bar">Barra de Café / Bebidas</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-stone-800">Área Destino KDS</label>
              <select
                value={areaDestino}
                onChange={(e) => setAreaDestino(e.target.value as AreaDestino)}
                className="w-full p-2.5 rounded-xl border border-stone-300 bg-white font-medium text-xs"
              >
                <option value="cocina">Cocina</option>
                <option value="barra">Barra</option>
                <option value="cafeteria">Cafetería</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-stone-800">Matriz de Menú (BCG)</label>
              <select
                value={engineeringCategory}
                onChange={(e) => setEngineeringCategory(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-stone-300 bg-white font-medium text-xs"
              >
                <option value="Estrella">⭐ Estrella (Alta rentab. / Alta venta)</option>
                <option value="Caballo de Batalla">🐎 Caballo de Batalla (Alta venta)</option>
                <option value="Rompecabezas">🧩 Rompecabezas (Alta rentabilidad)</option>
                <option value="Perro">🐕 Perro (Baja venta / Baja rentab.)</option>
              </select>
            </div>
          </div>

          {/* DESCRIPTION */}
          <div className="space-y-1">
            <label className="font-bold text-stone-800">Descripción Gourmet en Carta</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ingredientes clave, inspiración, técnica o notas de sabor..."
              className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-[#1400B9] text-xs font-normal"
            />
          </div>

          {/* ACTIVE STATUS TOGGLE */}
          <div className="flex items-center justify-between p-3 bg-stone-50 rounded-xl border border-stone-200">
            <div>
              <span className="font-bold text-stone-900 block">Disponible para Venta en Menú</span>
              <span className="text-[11px] text-stone-500">
                Si está desactivado, no aparecerá en el POS ni en la Web App del Comensal
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-stone-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1400B9]"></div>
            </label>
          </div>

          {/* EXTRAS & OPTION GROUPS SECTION */}
          <div className="space-y-3 pt-2 border-t border-stone-200">
            <div className="flex justify-between items-center">
              <div>
                <span className="font-bold text-stone-900 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-[#1400B9]" />
                  <span>Esquema de Modificadores / Extras Opcionales</span>
                </span>
                <span className="text-[10px] text-stone-500 block">
                  Elige proteína, tipo de leche, extras de aguacate, frutos rojos, etc.
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddOptionGroup}
                className="py-1 px-3 bg-[#1400B9] text-white rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-[#100096]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Agregar Grupo</span>
              </button>
            </div>

            {optionGroups.length > 0 && (
              <div className="space-y-3">
                {optionGroups.map((group, gIdx) => (
                  <div key={group.id} className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={group.name}
                        onChange={(e) =>
                          setOptionGroups((prev) =>
                            prev.map((g) => (g.id === group.id ? { ...g, name: e.target.value } : g))
                          )
                        }
                        placeholder="Nombre del grupo (ej. Elige tu Leche, Proteína, Extras)"
                        className="p-1.5 rounded-lg border border-stone-300 flex-1 font-bold text-xs bg-white"
                      />
                      <label className="flex items-center gap-1 text-[11px] font-semibold text-stone-600">
                        <input
                          type="checkbox"
                          checked={group.required}
                          onChange={(e) =>
                            setOptionGroups((prev) =>
                              prev.map((g) => (g.id === group.id ? { ...g, required: e.target.checked } : g))
                            )
                          }
                        />
                        <span>Obligatorio</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveOptionGroup(group.id)}
                        className="text-rose-600 hover:text-rose-800 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1.5 pl-2 border-l-2 border-[#1400B9]/30">
                      {group.options.map((opt) => (
                        <div key={opt.id} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={opt.name}
                            onChange={(e) =>
                              setOptionGroups((prev) =>
                                prev.map((g) =>
                                  g.id === group.id
                                    ? {
                                        ...g,
                                        options: g.options.map((o) =>
                                          o.id === opt.id ? { ...o, name: e.target.value } : o
                                        )
                                      }
                                    : g
                                )
                              )
                            }
                            placeholder="Nombre opción (ej. Leche de Avena, Extra Aguacate)"
                            className="p-1.5 rounded-lg border border-stone-300 flex-1 text-xs bg-white"
                          />
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-stone-500 font-bold">+$</span>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={opt.priceExtra}
                              onChange={(e) =>
                                setOptionGroups((prev) =>
                                  prev.map((g) =>
                                    g.id === group.id
                                      ? {
                                          ...g,
                                          options: g.options.map((o) =>
                                            o.id === opt.id ? { ...o, priceExtra: Number(e.target.value) || 0 } : o
                                          )
                                        }
                                      : g
                                  )
                                )
                              }
                              className="w-16 p-1.5 rounded-lg border border-stone-300 font-mono text-xs bg-white"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveOptionFromGroup(group.id, opt.id)}
                            className="text-stone-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddOptionToGroup(group.id)}
                        className="text-[11px] text-[#1400B9] font-bold flex items-center gap-1 hover:underline pt-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Agregar opción a este grupo</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-stone-200 flex justify-end items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold hover:bg-stone-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1400B9] hover:bg-[#100096] text-white font-bold flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Guardar Cambios del Platillo' : 'Crear Platillo'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
