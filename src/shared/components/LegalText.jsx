// src/shared/components/LegalText.jsx

// Agrupa los renglones del texto en títulos ("## "), listas ("- ") y párrafos
const parseBlocks = (contenido) => {
  const blocks = [];

  contenido.split("\n").forEach((line) => {
    const text = line.trim();
    const lastBlock = blocks.at(-1);

    if (!text) return;

    if (text.startsWith("## ")) {
      blocks.push({ type: "title", text: text.slice(3) });
    } else if (!text.startsWith("- ")) {
      blocks.push({ type: "paragraph", text });
    } else if (lastBlock?.type === "list") {
      lastBlock.items.push(text.slice(2));
    } else {
      blocks.push({ type: "list", items: [text.slice(2)] });
    }
  });

  return blocks;
};

// Texto de un documento legal con su formato
function LegalText({ contenido }) {
  return (
    <div className="text-sm text-gray-600 leading-relaxed break-words">
      {parseBlocks(contenido).map(({ type, text, items }, index) => {
        if (type === "title") {
          return (
            <h2
              key={index}
              className="mt-6 first:mt-0 text-base font-semibold text-texto"
            >
              {text}
            </h2>
          );
        }

        if (type === "list") {
          return (
            <ul key={index} className="mt-2 pl-5 list-disc space-y-1">
              {items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="mt-2">
            {text}
          </p>
        );
      })}
    </div>
  );
}

export default LegalText;
