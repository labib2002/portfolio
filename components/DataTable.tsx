/** Table twin for every chart: the WCAG-clean, tooltip-free way to the numbers. */
export default function DataTable({
  title = "View the data",
  head,
  rows,
}: {
  title?: string;
  head: string[];
  rows: (string | number)[][];
}) {
  return (
    <details className="tbl">
      <summary>{title}</summary>
      <div className="tbl-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
