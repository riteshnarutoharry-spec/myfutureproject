// components/TableShimmerLoader.tsx
export default function TableShimmer({ rows = 5, columns = 6 ,disableHeader = false}) {
  return (
    <div className="w-full animate-pulse">
      <table className="w-full table-fixed border-collapse">
        {!disableHeader && <thead>
          <tr>
            {[...Array(columns)].map((_, i) => (
              <th key={i} className="px-4 py-2">
                <div className="h-4 w-24 bg-gray-300 rounded" />
              </th>
            ))}
          </tr>
        </thead>}
        <tbody>
          {[...Array(rows)].map((_, rowIdx) => (
            <tr key={rowIdx} className="border-t border-gray-200">
              {[...Array(columns)].map((_, colIdx) => (
                <td key={colIdx} className="px-4 py-3">
                  <div className="h-4 w-full bg-gray-200 rounded" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
