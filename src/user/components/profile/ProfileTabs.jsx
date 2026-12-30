// src/user/components/profile/ProfileTabs.jsx

// Pestañas del perfil. tabs: [{ id, label }]
function ProfileTabs({ tabs, activeTab, onChange }) {
  return (
    <div role="tablist" className="flex gap-2 mt-4">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={activeTab === id}
          onClick={() => onChange(id)}
          className={`flex-1 min-h-11 px-3 py-2 rounded-full shadow-md text-sm leading-tight ${
            activeTab === id
              ? "bg-primary text-white font-medium"
              : "bg-white/90 text-texto"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default ProfileTabs;
