interface ReceiptLine {
  id: string;
  text: string;
  type: "error" | "warning";
}

interface ReceiptProps {
  title: string;
  lines: ReceiptLine[];
  tilt: number;
}

export default function Receipt({ title, lines, tilt }: ReceiptProps) {
  return (
    <div className="receipt" style={{ rotate: `${tilt}deg` }} role="status">
      <div className="receipt-head">★ {title} ★</div>
      <ul className="receipt-lines">
        {lines.map((line) => (
          <li key={line.id} className={`receipt-${line.type}`}>
            <span>{line.text}</span>
          </li>
        ))}
      </ul>
      <div className="receipt-barcode" />
    </div>
  );
}
