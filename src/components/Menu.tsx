import React from 'react';
import {
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
} from '@ionic/react';
import { useLocation } from 'react-router-dom';
import './Menu.css';

interface PostmanMenuItem {
  id: number;
  title: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DEL';
  description: string;
}

// EXACTAMENTE LOS 11 MENÚS DEL SISTEMA SIGEP-ENAPU
const postman11Menus: PostmanMenuItem[] = [
  {
    id: 1,
    title: 'Dashboard Gerencial',
    url: '/dashboard',
    method: 'GET',
    description: '/api/dashboard/kpis',
  },
  {
    id: 2,
    title: 'Terminales Portuarios',
    url: '/terminales',
    method: 'GET',
    description: '/api/terminal',
  },
  {
    id: 3,
    title: 'Operaciones Portuarias',
    url: '/operaciones',
    method: 'POST',
    description: '/api/operacion_portuaria',
  },
  {
    id: 4,
    title: 'Control de Naves',
    url: '/naves',
    method: 'GET',
    description: '/api/nave',
  },
  {
    id: 5,
    title: 'Clientes y Navieras',
    url: '/clientes',
    method: 'GET',
    description: '/api/cliente',
  },
  {
    id: 6,
    title: 'Tipos de Carga',
    url: '/tipo_carga',
    method: 'GET',
    description: '/api/tipo_carga',
  },
  {
    id: 7,
    title: 'Estados de Operación',
    url: '/estado_operacion',
    method: 'GET',
    description: '/api/estado_operacion',
  },
  {
    id: 8,
    title: 'Servicios y Tarifas',
    url: '/servicios',
    method: 'GET',
    description: '/api/servicio',
  },
  {
    id: 9,
    title: 'Facturación',
    url: '/facturas',
    method: 'POST',
    description: '/api/factura',
  },
  {
    id: 10,
    title: 'Detalle de Facturas',
    url: '/detalle_factura',
    method: 'GET',
    description: '/api/detalle_factura',
  },
  {
    id: 11,
    title: 'Usuarios y Roles',
    url: '/usuarios',
    method: 'POST',
    description: '/api/usuario',
  },
];

const Menu: React.FC = () => {
  const location = useLocation();

  return (
    <IonMenu contentId="main" type="overlay">
      <IonContent>
        {/* Cabecera Estilo Postman Workspace Sidebar */}
        <div className="postman-sidebar-header">
          <div className="postman-workspace-selector">
            <div className="postman-workspace-icon">
              <span>🚀</span>
            </div>
            <div className="postman-workspace-meta">
              <span className="postman-workspace-name">ENAPU Workspace</span>
              <span className="postman-workspace-badge">Team</span>
            </div>
            <span className="postman-chevron-down">⌄</span>
          </div>

          {/* Subbarra de Colecciones Postman */}
          <div className="postman-search-bar-sidebar">
            <span className="postman-search-icon-sm">🔍</span>
            <input
              type="text"
              placeholder="Filter collections"
              className="postman-filter-input"
            />
            <button className="postman-btn-icon" title="New Collection">+</button>
          </div>

          <div className="postman-collection-header">
            <span className="postman-collection-folder">📁</span>
            <span className="postman-collection-title">ENAPU API Collection</span>
            <span className="postman-item-count">11</span>
          </div>
        </div>

        {/* LISTA CON EXACTAMENTE LOS 11 MENÚS */}
        <IonList className="postman-menu-list">
          {postman11Menus.map((menu) => {
            const isSelected = location.pathname === menu.url;
            return (
              <IonMenuToggle key={menu.id} autoHide={false}>
                <IonItem
                  className={`postman-menu-item ${isSelected ? 'selected' : ''}`}
                  routerLink={menu.url}
                  routerDirection="none"
                  lines="none"
                  detail={false}
                >
                  <span className={`postman-method-badge method-${menu.method.toLowerCase()}`}>
                    {menu.method}
                  </span>
                  <div className="postman-item-content">
                    <IonLabel className="postman-item-title">{menu.title}</IonLabel>
                    <span className="postman-item-desc">{menu.description}</span>
                  </div>
                  <span className="postman-item-kebab">•••</span>
                </IonItem>
              </IonMenuToggle>
            );
          })}
        </IonList>

        {/* Pie de Página Sidebar Postman */}
        <div className="postman-sidebar-footer">
          <span className="postman-footer-text">11 / 11 endpoints sincronizados</span>
          <span className="postman-sync-indicator" title="Connected to Deno Deploy">● Deno Cloud</span>
        </div>
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
