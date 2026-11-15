import { useEffect, useRef, useState } from "react";

const supportCategories = [
  "Food and Drink",
  "Clothing",
  "Hygiene Products",
  "Wellness / Emotional Support",
  "Medical Help",
  "Social Worker / Psychiatrist",
  "Legal / Lawyer",
  "Other",
];

const nonTangibleCategories = new Set([
  "Wellness / Emotional Support",
  "Social Worker / Psychiatrist",
  "Legal / Lawyer",
]);

const categoryExamples = {
  "Food and Drink": "e.g. water, pizza",
  Clothing: "e.g. jacket, blankets",
  "Hygiene Products": "e.g. soap, toothbrushes",
  "Wellness / Emotional Support": "e.g. counseling, peer support",
  "Medical Help": "e.g. medication, first-aid supplies",
  "Social Worker / Psychiatrist": "e.g. case management, mental-health referral",
  "Legal / Lawyer": "e.g. ID assistance, legal consultation",
  Other: "e.g. phone, tent, transportation",
};

const createRows = (details = [], showPeopleHelped = true) =>
  supportCategories.map((category) => {
    const savedRow = details.find((detail) => detail.category === category);
    return {
      category,
      peopleHelped: savedRow?.peopleHelped ?? 0,
      itemsGiven:
        savedRow?.itemsGiven ??
        (nonTangibleCategories.has(category) ? "N/A" : 0),
      itemsIncluded:
        savedRow?.itemsIncluded ??
        (nonTangibleCategories.has(category) && showPeopleHelped
          ? "N/A"
          : ""),
      selected: Boolean(savedRow),
    };
  });

const SupportProvidedTable = ({
  onUpdate = () => {},
  details = [],
  headers = {},
  placeholders = {},
  showPeopleHelped = true,
  idPrefix = "support",
}) => {
  const {
    category = "Support provided",
    people = "People helped",
    items = "Items given",
    included = "Items included",
  } = headers;
  const {
    itemsGiven: itemsGivenPlaceholder = "Enter a quantity",
    itemsIncluded: itemsIncludedPlaceholder = "Add item details",
  } = placeholders;
  const [rows, setRows] = useState(() =>
    createRows(details, showPeopleHelped),
  );
  const onUpdateRef = useRef(onUpdate);

  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    const activeRows = rows.filter(
      ({ peopleHelped, itemsGiven, itemsIncluded, selected }) =>
        (!showPeopleHelped && selected) ||
        Number(peopleHelped) > 0 ||
        (itemsGiven !== "N/A" && itemsGiven !== "") ||
        (itemsIncluded !== "N/A" && itemsIncluded !== ""),
    );

    onUpdateRef.current({
      details: activeRows.map(({ selected, ...row }) => row),
      categories: activeRows.map(({ category }) => category),
      totalPeopleHelped: rows.reduce(
        (total, row) => total + (Number(row.peopleHelped) || 0),
        0,
      ),
      totalItemsGiven: rows.reduce(
        (total, row) =>
          total + (row.itemsGiven === "N/A" ? 0 : Number(row.itemsGiven) || 0),
        0,
      ),
      itemsIncludedSummary: activeRows
        .filter(({ itemsIncluded }) => itemsIncluded && itemsIncluded !== "N/A")
        .map(({ category, itemsIncluded }) => `${category}: ${itemsIncluded}`)
        .join("; "),
    });
  }, [rows, showPeopleHelped]);

  const updateRow = (category, field, value) => {
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.category === category
          ? {
              ...row,
              [field]: value,
              ...(!showPeopleHelped && field !== "selected"
                ? { selected: true }
                : {}),
            }
          : row,
      ),
    );
  };

  const gridClassName = showPeopleHelped
    ? "grid-cols-[minmax(220px,1fr)_140px_140px_minmax(220px,1fr)]"
    : "grid-cols-[minmax(260px,1fr)_140px_minmax(220px,1fr)]";

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <div className="min-w-[620px]">
        <div
          className={`grid ${gridClassName} gap-4 border-b border-gray-200 bg-gray-50 px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500`}
        >
          <div>{category}</div>
          {showPeopleHelped && <div>{people}</div>}
          <div>{items}</div>
          <div>{included}</div>
        </div>
        {rows.map((row) => (
          <div
            key={row.category}
            className={`grid ${gridClassName} items-center gap-4 border-b border-gray-100 px-4 py-4 last:border-b-0`}
          >
            <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
              {row.category}
            </label>
            {showPeopleHelped && (
              <input
                id={`${idPrefix}-people-${row.category}`}
                type="number"
                min="0"
                inputMode="numeric"
                value={row.peopleHelped}
                onChange={(event) =>
                  updateRow(row.category, "peopleHelped", event.target.value)
                }
                className="h-12 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-800 outline-none focus:border-[#5F36D6] focus:ring-1 focus:ring-[#5F36D6]"
                aria-label={`${row.category} people helped`}
              />
            )}
            <input
              id={`${idPrefix}-items-${row.category}`}
              type="text"
              inputMode="numeric"
              value={row.itemsGiven}
              placeholder={itemsGivenPlaceholder}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "" || value.toLowerCase() === "n/a" || /^\d+$/.test(value)) {
                  updateRow(
                    row.category,
                    "itemsGiven",
                    value.toLowerCase() === "n/a" ? "N/A" : value,
                  );
                }
              }}
              className="h-12 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-800 outline-none focus:border-[#5F36D6] focus:ring-1 focus:ring-[#5F36D6]"
              aria-label={`${row.category} ${showPeopleHelped ? "items given" : "items needed"}`}
            />
            <input
              id={`${idPrefix}-included-${row.category}`}
              type="text"
              value={row.itemsIncluded}
              onChange={(event) =>
                updateRow(row.category, "itemsIncluded", event.target.value)
              }
              placeholder={
                row.itemsGiven === "N/A"
                  ? showPeopleHelped
                    ? "N/A"
                    : categoryExamples[row.category]
                  : categoryExamples[row.category] || itemsIncludedPlaceholder
              }
              className="h-12 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-800 outline-none focus:border-[#5F36D6] focus:ring-1 focus:ring-[#5F36D6]"
              aria-label={`${row.category} ${showPeopleHelped ? "items included" : "items requested"}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SupportProvidedTable;
