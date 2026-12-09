// shows a rating as 5 stars, the filled ones glow
export default function RatingStars({ rating }: { rating?: number }) {
  if (!rating) {
    return <p className="muted text-sm">Not rated</p>;
  }

  const stars = [1, 2, 3, 4, 5];

  return (
    <p className="text-lg tracking-widest" aria-label={`Rated ${rating} out of 5`}>
      {stars.map((star) => (
        <span
          key={star}
          aria-hidden="true"
          className={star <= rating ? "text-neon text-shadow-[0_0_8px_rgb(0_229_255/0.8)]" : "text-cyan-100/20"}
        >
          ★
        </span>
      ))}
    </p>
  );
}
