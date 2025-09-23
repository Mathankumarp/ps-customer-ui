import { Button } from "@/components/ui/button";

const Pagination = ({
  total,
  current,
  itemsPerPage,
  onPageChange,
}: {
  total: number;
  current: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}) => {
  const totalPages = Math.ceil(total / itemsPerPage);
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (current > 4) pages.push('...');
      const start = Math.max(2, current - 1);
      const end = Math.min(totalPages - 1, current + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (current < totalPages - 3) pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="mt-4">
      <div className="flex gap-2 justify-center flex-wrap text-sm">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(current - 1)}
          disabled={current === 1}
        >
          Previous
        </Button>

        {getPageNumbers().map((page, index) =>
          typeof page === 'string' ? (
            <span key={index} className="px-2 py-1 text-gray-500">…</span>
          ) : (
            <Button
              key={index}
              size="sm"
              variant={current === page ? 'default' : 'ghost'}
              onClick={() => onPageChange(page)}
            >
              {page}
            </Button>
          )
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(current + 1)}
          disabled={current === totalPages}
        >
          Next
        </Button>
      </div>

      <div className="text-center mt-2 text-sm text-muted-foreground">
        {total === 0
          ? "No items to display."
          : `Showing ${(current - 1) * itemsPerPage + 1}-${Math.min(current * itemsPerPage, total)} of ${total} items`}
      </div>
    </div>
  );
};

export default Pagination;
