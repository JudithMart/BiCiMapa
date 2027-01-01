import ButtonPink from "../../../shared/components/ButtonPink";
import RouteInfo from "../BicitasRoute/RouteInfo";
import RoutePlaces from "../BicitasRoute/RoutePlaces";
import RouteAccess from "../BicitasRoute/RouteAccess";

// experiencias: las que se pueden ligar a esta ruta
function RoutesBicitasForm({
  form,
  setForm,
  onSave,
  lugares,
  experiencias,
  onCreateLugar,
}) {
  return (
    <div className="w-full px-8 pb-8">
      <div className="grid lg:grid-cols-2 gap-10">
        <div>
          <RouteInfo form={form} setForm={setForm} />
          <RouteAccess
            form={form}
            setForm={setForm}
            experiencias={experiencias}
          />
        </div>

        <RoutePlaces
          form={form}
          setForm={setForm}
          lugares={lugares}
          onCreateLugar={onCreateLugar}
        />
        
      </div>

      <div className="flex justify-center mt-10">
        <ButtonPink
          texto="Guardar ruta"
          px="px-6"
          onClick={() => onSave(form)}
        />
      </div>
    </div>
  );
}

export default RoutesBicitasForm;
