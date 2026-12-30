// src/user/components/map/PlacesSheet.jsx
import PlaceListItem from "./PlaceListItem";
import SheetOverlay from "./SheetOverlay";

// Lista de lugares que se abre sobre el mapa.
// items: [{ place, minutes, km }], ver sortByDistance
function PlacesSheet({
  title,
  subtitle,
  items,
  emptyMessage,
  onSelectPlace,
  onClose,
}) {
  return (
    <SheetOverlay title={title} subtitle={subtitle} onClose={onClose}>
      {items.map(({ place, minutes, km }) => (
        <PlaceListItem
          key={place.id}
          place={place}
          detail={minutes && `${minutes} min | ${km} km`}
          onClick={() => onSelectPlace(place)}
        />
      ))}

      {items.length === 0 && (
        <p className="px-5 pb-4 text-sm text-gray-500">{emptyMessage}</p>
      )}
    </SheetOverlay>
  );
}

export default PlacesSheet;
