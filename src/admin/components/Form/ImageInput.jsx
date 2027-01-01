// src/admin/components/Form/ImageInput.jsx

// Elegir una imagen, con vista previa. El archivo se sube hasta guardar.
// onChange(archivo, urlDeVistaPrevia)
function ImageInput({ id, url, onChange }) {
  return (
    <>
      <input
        id={id}
        type="file"
        accept="image/*"
        className="max-w-full text-sm"
        onChange={(e) => {
          const file = e.target.files[0];

          if (file) onChange(file, URL.createObjectURL(file));
        }}
      />
      {url && (
        <img
          src={url}
          alt="Vista previa"
          className="w-48 max-w-full mt-3 rounded-xl"
        />
      )}
    </>
  );
}

export default ImageInput;
