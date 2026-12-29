import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ENDPOINTS } from '../config/api';
import { useAuth } from './AuthContext';

export interface CatalogProduct {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  categoria: string;
  unidad: string;
  precio: number;
  imagen_url: string;
}

export interface CartItem {
  product: CatalogProduct;
  cantidad: number;
}

export interface OrderItem {
  id: number;
  codigo: string;
  nombre: string;
  unidad: string;
  precio: number;
  cantidad: number;
  subtotal: number;
}

export type MetodoPago = 'Yape' | 'Transferencia' | 'Pago Online Culqi';

export interface Pedido {
  id: number;
  numeroOrden: string;
  numeroFactura: string;
  fecha: string;
  cliente: string;
  ruc?: string;
  notas?: string;
  metodoPago: MetodoPago;
  referenciaPago?: string;
  comprobantePagoUrl?: string;
  estado: 'Pendiente de Pago (Yape)' | 'Pagado' | 'Facturado';
  moneda: 'USD';
  subtotal: number;
  igv: number;
  total: number;
  items: OrderItem[];
}

interface CheckoutInput {
  cliente: string;
  ruc?: string;
  notas?: string;
  metodoPago: MetodoPago;
  referenciaPago?: string;
  comprobantePagoUrl?: string;
}

interface CartContextType {
  items: CartItem[];
  pedidos: Pedido[];
  totalItems: number;
  subtotal: number;
  igv: number;
  total: number;
  addItem: (product: CatalogProduct, cantidad?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, cantidad: number) => void;
  clearCart: () => void;
  checkout: (input: CheckoutInput) => Promise<Pedido>;
  marcarPedidoPagado: (pedidoId: number, referencia?: string) => void;
}

const IGV_RATE = 0.18;

const CartContext = createContext<CartContextType>({
  items: [],
  pedidos: [],
  totalItems: 0,
  subtotal: 0,
  igv: 0,
  total: 0,
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  checkout: async () => {
    throw new Error('CartProvider not initialized');
  },
  marcarPedidoPagado: () => {},
});

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  useEffect(() => {
    let active = true;
    const url = user?.id_usuario && user?.rol !== 'Administrador'
      ? `${ENDPOINTS.PEDIDO}?id_usuario=${user.id_usuario}`
      : ENDPOINTS.PEDIDO;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (active && res?.success && Array.isArray(res.data)) {
          setPedidos(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id_usuario, user?.rol]);

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.cantidad, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.product.precio * item.cantidad, 0),
    [items]
  );

  const igv = useMemo(() => subtotal * IGV_RATE, [subtotal]);
  const total = useMemo(() => subtotal + igv, [subtotal, igv]);

  const addItem = (product: CatalogProduct, cantidad = 1) => {
    const qty = Math.max(1, Math.floor(cantidad));
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, cantidad: i.cantidad + qty } : i
        );
      }
      return [...prev, { product, cantidad: qty }];
    });
  };

  const removeItem = (productId: number) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateQuantity = (productId: number, cantidad: number) => {
    if (cantidad <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, cantidad: Math.floor(cantidad) } : i))
    );
  };

  const clearCart = () => setItems([]);

  const syncFacturaBackend = async (pedido: Pedido, idClienteOverride?: number) => {
    const isCulqiPaid = pedido.metodoPago === 'Pago Online Culqi' && Boolean(pedido.referenciaPago);
    const hasScreenshot = Boolean(pedido.comprobantePagoUrl?.trim());
    const estadoCobranza = isCulqiPaid
      ? 'Cobrada'
      : hasScreenshot
        ? 'En Validación'
        : pedido.estado === 'Pagado'
          ? 'Cobrada'
          : 'Pendiente';
    const validacionPagoEstado = isCulqiPaid
      ? 'Aprobado'
      : hasScreenshot
        ? 'En Validación'
        : undefined;
    const payload = {
      serie_numero: pedido.numeroFactura,
      id_cliente: idClienteOverride || 1,
      fecha_emision: pedido.fecha,
      moneda: pedido.moneda,
      subtotal: Number(pedido.subtotal.toFixed(2)),
      igv: Number(pedido.igv.toFixed(2)),
      total: Number(pedido.total.toFixed(2)),
      estado_cobranza: estadoCobranza,
      validacion_pago_estado: validacionPagoEstado,
      metodo_pago: pedido.metodoPago,
      referencia_pago: pedido.referenciaPago || undefined,
      comprobante_pago_url: pedido.comprobantePagoUrl || undefined,
      concepto: `E-Commerce ${pedido.numeroOrden} (${pedido.metodoPago}) - ${pedido.items.map((i) => `${i.nombre} x${i.cantidad}`).join(', ')}`,
    };

    try {
      await fetch(ENDPOINTS.FACTURA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Sin caché local de facturas
    }
  };

  const checkout = async (input: CheckoutInput): Promise<Pedido> => {
    const now = new Date();
    const fecha = now.toISOString().split('T')[0];
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const numeroOrden = `ORD-${now.getFullYear()}-${suffix}`;
    const numeroFactura = `F001-000${suffix}`;

    const orderItems: OrderItem[] = items.map((i) => ({
      id: i.product.id,
      codigo: i.product.codigo,
      nombre: i.product.nombre,
      unidad: i.product.unidad,
      precio: i.product.precio,
      cantidad: i.cantidad,
      subtotal: i.product.precio * i.cantidad,
    }));

    const hasProof = Boolean(input.comprobantePagoUrl?.trim() || input.referenciaPago?.trim());
    const estado: Pedido['estado'] =
      hasProof || input.metodoPago === 'Pago Online Culqi'
        ? 'Pagado'
        : input.metodoPago === 'Yape'
          ? 'Pendiente de Pago (Yape)'
          : 'Facturado';

    let nuevoPedido: Pedido = {
      id: Date.now(),
      numeroOrden,
      numeroFactura,
      fecha,
      cliente: input.cliente.trim() || 'CLIENTE PORTUARIO',
      ruc: input.ruc?.trim() || undefined,
      notas: input.notas?.trim() || undefined,
      metodoPago: input.metodoPago,
      referenciaPago: input.referenciaPago?.trim() || undefined,
      comprobantePagoUrl: input.comprobantePagoUrl?.trim() || undefined,
      estado,
      moneda: 'USD',
      subtotal,
      igv,
      total,
      items: orderItems,
    };

    let resolvedClienteId: number | undefined;
    try {
      const res = await fetch(ENDPOINTS.PEDIDO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...nuevoPedido,
          id_usuario: user?.id_usuario,
        }),
      }).then((r) => r.json());
      if (res?.success && res?.data) {
        resolvedClienteId = res.data.id_cliente;
        nuevoPedido = res.data;
      }
    } catch {
      // Mantiene estado en memoria si el servidor no responde
    }

    setPedidos((prev) => [nuevoPedido, ...prev]);
    clearCart();
    await syncFacturaBackend(nuevoPedido, resolvedClienteId);
    return nuevoPedido;
  };

  const marcarPedidoPagado = (pedidoId: number, referencia?: string) => {
    const refFinal = referencia?.trim() || 'YAPE-CONFIRMADO';
    setPedidos((prev) =>
      prev.map((p) =>
        p.id === pedidoId
          ? {
              ...p,
              estado: 'Pagado',
              referenciaPago: refFinal,
            }
          : p
      )
    );
    void fetch(`${ENDPOINTS.PEDIDO}/${pedidoId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        estado: 'Pagado',
        referenciaPago: refFinal,
      }),
    }).catch(() => {});
  };

  return (
    <CartContext.Provider
      value={{
        items,
        pedidos,
        totalItems,
        subtotal,
        igv,
        total,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        checkout,
        marcarPedidoPagado,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
export default CartContext;
