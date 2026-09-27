import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Library, MessageSquare, Video, Calendar, Bot, ChevronDown, Hash, Users, BookOpen } from 'lucide-react';
import UserPanel from './UserPanel';
import './ChannelSidebar.css';

export default function ChannelSidebar({ currentUser, onEditProfile, onLogout, userRole }) {
  const {
    activeMapel,
    mapels,
    channels,
    activeChannel,
    setActiveChannel,
    homeView,
    selectClassroomHome,
    selectUpcomingTasksHome,
    selectScheduleHome
  } = useAppContext();

  const currentMapel = mapels.find(m => m.id === activeMapel);

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'Library': return <Library size={20} />;
      case 'MessageSquare': return <MessageSquare size={20} />;
      case 'Users': return <Users size={20} />;
      case 'Video': return <Video size={20} />;
      case 'Calendar': return <Calendar size={20} />;
      case 'Bot': return <Bot size={20} color="#00C6FF" />;
      default: return <Hash size={20} />;
    }
  };

  if (activeMapel === 'home') {
    return (
      <div className="channel-sidebar">
        <div className="channel-header">
          <h2>Beranda</h2>
        </div>
        <div className="channel-content">
          <div className="channel-category">
            <div className="category-header">
              <ChevronDown size={12} />
              <span>Menu Utama</span>
            </div>
            <div 
              className={`channel-item ${homeView === 'classes' ? 'active' : ''}`}
              onClick={selectClassroomHome}
            >
              <Users size={20} />
              <span>Semua Kelas</span>
            </div>
            {userRole === 'siswa' && (
              <div
                className={`channel-item ${homeView === 'tasks' ? 'active' : ''}`}
                onClick={selectUpcomingTasksHome}
              >
                <BookOpen size={20} />
                <span>Tugas Mendatang</span>
              </div>
            )}
            <div
              className={`channel-item ${homeView === 'schedule' ? 'active' : ''}`}
              onClick={selectScheduleHome}
            >
              <Calendar size={20} />
              <span>Jadwal</span>
            </div>
          </div>
        </div>
        <UserPanel
          currentUser={currentUser}
          onEditProfile={onEditProfile}
          onLogout={onLogout}
          role={userRole}
        />
      </div>
    );
  }

  return (
    <div className="channel-sidebar">
      <div className="channel-header">
        <h2>{currentMapel?.name}</h2>
        <ChevronDown size={20} />
      </div>
      
      <div className="channel-content">
        <div className="channel-category">
          <div className="category-header">
            <ChevronDown size={12} />
            <span>Fitur Kelas</span>
          </div>
          
          {channels.map(channel => (
            <div 
              key={channel.id}
              className={`channel-item ${activeChannel === channel.id ? 'active' : ''}`}
              onClick={() => setActiveChannel(channel.id)}
            >
              {getIcon(channel.icon)}
              <span className={channel.id === 'ai' ? 'ai-text' : ''}>{channel.name}</span>
            </div>
          ))}
        </div>
      </div>
      <UserPanel
        currentUser={currentUser}
        onEditProfile={onEditProfile}
        onLogout={onLogout}
        role={userRole}
      />
    </div>
  );
}
