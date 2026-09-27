import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Home, Plus, Star } from 'lucide-react';
import './ServerSidebar.css';

export default function ServerSidebar({ onAddClass }) {
  const { mapels, activeMapel, setActiveMapel, userRole } = useAppContext();
  const addClassTitle = userRole === 'siswa' ? 'Gabung Kelas' : 'Tambah Kelas';

  return (
    <div className="server-sidebar">
      <div 
        className={`server-icon ${activeMapel === 'home' ? 'active' : ''}`}
        onClick={() => setActiveMapel('home')}
        title="Home"
      >
        <div className="server-indicator"></div>
        <div className="icon-wrapper home-icon">
          <Home size={28} />
        </div>
      </div>

      <div className="server-separator"></div>

      {mapels.map((mapel) => (
        <div 
          key={mapel.id}
          className={`server-icon ${activeMapel === mapel.id ? 'active' : ''}`}
          onClick={() => setActiveMapel(mapel.id)}
          title={mapel.name}
        >
          <div className="server-indicator"></div>
          <div className="icon-wrapper" style={{ backgroundColor: mapel.color }}>
            <span className="mapel-emoji">{mapel.icon}</span>
          </div>
        </div>
      ))}

      {onAddClass && (
        <div
          className="server-icon add-server"
          title={addClassTitle}
          onClick={onAddClass}
        >
          <div className="icon-wrapper">
            <Plus size={24} color="#23A559" />
          </div>
        </div>
      )}

    </div>
  );
}
