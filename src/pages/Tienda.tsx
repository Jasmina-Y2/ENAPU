import React, { useEffect, useMemo, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonPage,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  cartOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { ENDPOINTS } from '../config/api';
import { CatalogProduct, useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import './Ecommerce.css';

const PRODUCT_IMAGES: Record<string, string> = {
  remolcaje: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
  muelle: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80',
  practico: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
  practicaje: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
  estiba: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=600&q=80',
  almacenamiento: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  teu: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  amarre: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=600&q=80',
};

const getProductImage = (textSource: string, customUrl?: string): string => {
  if (customUrl && customUrl.trim()) return customUrl;
  const lower = textSource.toLowerCase();
  for (const [key, url] of Object.entries(PRODUCT_IMAGES)) {
    if (lower.includes(key)) return url;
  }
  return 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80';
};

const parseNumericPrice = (tarifaBase?: number, tarifaStr?: string): number => {
  if (typeof tarifaBase === 'number' && !isNaN(tarifaBase) && tarifaBase > 0) {
    return tarifaBase;
  }
  const match = (tarifaStr || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : 100;
};

const CATALOGO_DEMO: CatalogProduct[] = [
  {
    id: 1,
    codigo: 'SERV-01',
    nombre: 'Uso de Muelle por Eslora',
    descripcion: 'Tarifa oficial por permanencia y atraque de nave en muelle operativo ENAPU.',
    categoria: 'Por Nave',
    unidad: 'metro / hora',
    precio: 0.85,
    imagen_url: PRODUCT_IMAGES.muelle,
  },
  {
    id: 2,
    codigo: 'SERV-02',
    nombre: 'Servicio de Remolcaje Portuario',
    descripcion: 'Asistencia de remolcadores para maniobras seguras de entrada y salida.',
    categoria: 'Por Maniobra',
    unidad: 'maniobra',
    precio: 450,
    imagen_url: PRODUCT_IMAGES.remolcaje,
  },
  {
    id: 3,
    codigo: 'SERV-03',
    nombre: 'Servicio de Prácticos de Puerto',
    descripcion: 'Pilotaje especializado para aproximación y atraque en terminal portuario.',
    categoria: 'Por Maniobra',
    unidad: 'maniobra',
    precio: 280,
    imagen_url: PRODUCT_IMAGES.practico,
  },
  {
    id: 4,
    codigo: 'SERV-04',
    nombre: 'Estiba y Desestiba de Granel',
    descripcion: 'Operación de carga y descarga mecanizada para granel sólido y mineral.',
    categoria: 'Por Carga',
    unidad: 'TM',
    precio: 4.2,
    imagen_url: PRODUCT_IMAGES.estiba,
  },
  {
    id: 5,
    codigo: 'SERV-05',
    nombre: 'Almacenamiento Temporal de TEUs',
    descripcion: 'Custodia en patio de contenedores con vigilancia y control de inventario.',
    categoria: 'Por Contenedor',
    unidad: 'día / TEU',
    precio: 12,
    imagen_url: PRODUCT_IMAGES.almacenamiento,
  },
  {
    id: 6,
    codigo: 'SERV-06',
    nombre: 'Amarre y Desamarre de Naves',
    descripcion: 'Cuadrilla certificada de muelle para sujeción segura de cabos en bitas.',
    categoria: 'Por Maniobra',
    unidad: 'maniobra',
    precio: 165,
    imagen_url: PRODUCT_IMAGES.amarre,
  },
];

const Tienda: React.FC = () => {
  const { t, tr } = useLanguage();
  const navigate = useNavigate();
  const { addItem, totalItems } = useCart();

  const [productos, setProductos] = useState<CatalogProduct[]>(CATALOGO_DEMO);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const cargarCatalogo = async () => {
    setLoading(true);
    try {
      const res = await fetch(ENDPOINTS.SERVICIO);
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        const mapped: CatalogProduct[] = json.data.map((item: any, idx: number) => {
          const nombre = item.descripcion || item.nombre || 'Servicio Portuario';
          const codigo = item.categoria || item.codigo || `SERV-0${idx + 1}`;
          const categoria = item.aplicacion || item.unidad_cobro || 'Por Maniobra';
          const unidad = item.unidad_cobro || item.aplicacion || 'servicio';
          const precio = parseNumericPrice(Number(item.tarifa_base), item.tarifa);
          return {
            id: Number(item.id_servicio || item.id || idx + 1),
            codigo,
            nombre,
            descripcion: item.detalle || `Contratación en línea de ${nombre} (${unidad}).`,
            categoria,
            unidad,
            precio,
            imagen_url: getProductImage(`${nombre} ${codigo} ${categoria}`, item.imagen_url),
          };
        });
        setProductos(mapped);
      }
    } catch {
      // Mantiene catálogo demo de respaldo
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCatalogo();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return productos.filter((p) => {
      if (!q) return true;
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q)
      );
    });
  }, [productos, searchTerm]);

  const getQty = (id: number) => quantities[id] || 1;

  const changeQty = (id: number, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta),
    }));
  };

  const handleAdd = (product: CatalogProduct) => {
    const qty = getQty(product.id);
    addItem(product, qty);
    setToastMsg(`"${product.nombre}" (x${qty}) agregado al carrito`);
    setShowToast(true);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Catálogo E-Commerce', 'E-Commerce Catalog')}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="ecom-header-cart-btn"
              onClick={() => navigate('/carrito')}
            >
              <IonIcon icon={cartOutline} />
              <span>{tr("Carrito")}</span>
              <span className="ecom-cart-count-pill">{totalItems}</span>
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ecom-page-content">
        <div className="ecom-container">
          <div className="ecom-toolbar-card" style={{ paddingBottom: '12px' }}>
            <IonSearchbar
              className="ecom-searchbar"
              style={{ marginBottom: 0 }}
              placeholder={tr("Buscar servicio, código o tipo de operación...")}
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value || '')}
            />
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
              <IonSpinner name="crescent" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="ecom-empty-box">
              {tr("No se encontraron servicios que coincidan con tu búsqueda.")} </div>
          ) : (
            <div className="ecom-catalog-grid">
              {filteredProducts.map((product) => (
                <div key={product.id} className="ecom-product-card">
                  <div className="ecom-product-img-wrap">
                    <img
                      src={product.imagen_url}
                      alt={product.nombre}
                      className="ecom-product-img"
                    />
                  </div>

                  <div className="ecom-product-body">
                    <h3 className="ecom-product-title">{product.nombre}</h3>

                    <div className="ecom-product-meta">
                      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#6b7280' }}>
                        {product.codigo} · {product.categoria}
                      </span>
                      <div style={{ textAlign: 'right' }}>
                        <div className="ecom-price-tag">USD {product.precio.toFixed(2)}</div>
                        <div className="ecom-unit-text">por {product.unidad}</div>
                      </div>
                    </div>

                    <p className="ecom-product-desc">{product.descripcion}</p>

                    <div className="ecom-product-actions">
                      <div className="ecom-qty-box">
                        <button
                          type="button"
                          className="ecom-qty-btn"
                          onClick={() => changeQty(product.id, -1)}
                        >
                          -
                        </button>
                        <span className="ecom-qty-val">{getQty(product.id)}</span>
                        <button
                          type="button"
                          className="ecom-qty-btn"
                          onClick={() => changeQty(product.id, 1)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="ecom-add-btn"
                        onClick={() => handleAdd(product)}
                      >
                        <IonIcon icon={checkmarkCircleOutline} />
                        <span>{tr("Agregar")}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2000}
          position="bottom"
        />
      </IonContent>
    </IonPage>
  );
};

export default Tienda;
