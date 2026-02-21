export default function NumberBalls({ numbers }) {
  if (!numbers || numbers.length === 0) return null;

  return (
    <div className="balls-container">
      {numbers.map((n) => (
        <span key={n} className="ball">
          {String(n).padStart(2, '0')}
        </span>
      ))}
    </div>
  );
}
