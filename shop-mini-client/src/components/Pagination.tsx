type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const goTo = (nextPage: number) => {
    onChange(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="container pagination">
      <button disabled={page <= 1} onClick={() => goTo(page - 1)}>
        ← Trước
      </button>
      <span>
        Trang {page}/{totalPages}
      </span>
      <button disabled={page >= totalPages} onClick={() => goTo(page + 1)}>
        Sau →
      </button>
    </div>
  );
}
