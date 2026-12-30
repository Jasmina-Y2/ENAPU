import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { ENDPOINTS } from '../config/api';
import { TARIFARIO_OFICIAL_ENAPU } from '../config/tarifarioEnapu';
import { useLanguage } from '../context/LanguageContext';
import './Ecommerce.css';

interface CatalogProduct {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  categoria: string;
  unidad: string;
  precio: number;
  imagen_url: string;
}

const PRODUCT_IMAGES: Record<string, string> = {
  lancha: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80',
  agua: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80',
  energ: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=600&q=80',
  reefer: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=600&q=80',
  barrera: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
  seguridad: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
  pasajero: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
  equipo: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
  desglose: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
  tarja: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
  remolcaje: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
  practicaje: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
  amarradero: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80',
  'uso de muelle': 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=600&q=80',
  'uso del muelle': 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=600&q=80',
  muelle: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80',
  amarre: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=600&q=80',
  desamarre: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=600&q=80',
  transferencia: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  manipuleo: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
  almacenaje: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  almacenamiento: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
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

const CATALOGO_DEMO: CatalogProduct[] = TARIFARIO_OFICIAL_ENAPU.map((item) => ({
  id: item.id,
  codigo: item.codigo,
  nombre: item.nombre,
  descripcion: item.detalle,
  categoria: item.unidad_cobro,
  unidad: item.unidad_cobro,
  precio: item.tarifa_base,
  imagen_url: item.imagen_url,
}));

const Tienda: React.FC = () => {
  const { t, tr } = useLanguage();
  const location = useLocation();
  const catParam = new URLSearchParams(location.search).get('categoria');
  const resolveCategoria = (
    p: string | null
  ): 'Todos' | 'Servicios a la Nave' | 'Servicios a la Carga' | 'Servicios Complementarios' =>
    p === 'nave'
      ? 'Servicios a la Nave'
      : p === 'carga'
        ? 'Servicios a la Carga'
        : p === 'complementarios'
          ? 'Servicios Complementarios'
          : 'Todos';

  const [productos, setProductos] = useState<CatalogProduct[]>(CATALOGO_DEMO);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<
    'Todos' | 'Servicios a la Nave' | 'Servicios a la Carga' | 'Servicios Complementarios'
  >(() => resolveCategoria(catParam));

  useEffect(() => {
    setCategoriaFiltro(resolveCategoria(catParam));
  }, [catParam]);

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
      if (categoriaFiltro !== 'Todos' && p.codigo !== categoriaFiltro) return false;
      if (!q) return true;
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q)
      );
    });
  }, [productos, searchTerm, categoriaFiltro]);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>
            {categoriaFiltro === 'Servicios a la Nave'
              ? t('Servicios a la Nave', 'Vessel Services')
              : categoriaFiltro === 'Servicios a la Carga'
                ? t('Servicios a la Carga', 'Cargo Services')
                : categoriaFiltro === 'Servicios Complementarios'
                  ? t('Servicios Complementarios', 'Complementary Services')
                  : t('Catálogo de Servicios', 'Service Catalog')}
          </IonTitle>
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

                    <p className="ecom-product-desc" style={{ whiteSpace: 'pre-line' }}>{product.descripcion}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Tienda;
