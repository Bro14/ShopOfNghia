type Props = {
  value: number;
  onChange?: (rating: number) => void;
  size?: number;
};

export default function StarRating({ value, onChange, size = 18 }: Props) {
  const stars = [1, 2, 3, 4, 5];

  if (!onChange) {
    return (
      <span className="stars-display" aria-label={`${value} trên 5 sao`}>
        {stars.map((s) => (
          <svg
            key={s}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={s <= Math.round(value) ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            className={s <= Math.round(value) ? "star filled" : "star"}
            aria-hidden="true"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ))}
      </span>
    );
  }

  return (
    <div className="stars-picker" role="radiogroup" aria-label="Chọn số sao đánh giá">
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          className={s <= value ? "star-btn filled" : "star-btn"}
          aria-label={`${s} sao`}
          aria-checked={value === s}
          role="radio"
          onClick={() => onChange(s)}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={s <= value ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </button>
      ))}
    </div>
  );
}
