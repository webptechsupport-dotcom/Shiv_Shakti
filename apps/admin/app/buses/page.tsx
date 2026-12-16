"use client";

import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";

interface BusRow {
  id: string;
  name: string;
  registrationNumber: string;
  category: string;
  capacity: number;
  status: "ACTIVE" | "MAINTENANCE" | "INACTIVE";
}

const INITIAL_BUSES: BusRow[] = [
  {
    id: "bus-1",
    name: "Volvo 9600 Multi-Axle AC Sleeper",
    registrationNumber: "HP-01-SS-9601",
    category: "Volvo Multi-Axle AC Sleeper",
    capacity: 36,
    status: "ACTIVE",
  },
  {
    id: "bus-2",
    name: "Himalayan Glider Luxury AC Semi-Sleeper",
    registrationNumber: "HP-01-SS-7204",
    category: "Luxury AC Semi-Sleeper",
    capacity: 30,
    status: "ACTIVE",
  },
];

const columnHelper = createColumnHelper<BusRow>();

export default function AdminBusesPage() {
  const [buses, setBuses] = useState<BusRow[]>(INITIAL_BUSES);
  const [globalFilter, setGlobalFilter] = useState("");
  const [newName, setNewName] = useState("");
  const [newReg, setNewReg] = useState("");
  const [newCategory, setNewCategory] = useState("AC Sleeper");
  const [newCap, setNewCap] = useState(36);

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", { header: "Coach Name" }),
      columnHelper.accessor("registrationNumber", { header: "Reg. Number" }),
      columnHelper.accessor("category", { header: "Category" }),
      columnHelper.accessor("capacity", { header: "Capacity" }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => (
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
              info.getValue() === "ACTIVE"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {info.getValue()}
          </span>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: buses,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newReg.trim()) return;
    setBuses((prev) => [
      {
        id: `bus-${Date.now()}`,
        name: newName,
        registrationNumber: newReg.toUpperCase(),
        category: newCategory,
        capacity: newCap,
        status: "ACTIVE",
      },
      ...prev,
    ]);
    setNewName("");
    setNewReg("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Bus &amp; Fleet Management
          </h1>
          <p className="text-xs text-ink-muted">
            Manage registration numbers, categories, seating capacity, and
            operational availability via `/api/v1/admin/buses`.
          </p>
        </div>
      </div>

      {/* Add Bus Form */}
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-5"
      >
        <input
          placeholder="Bus Name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          placeholder="Reg. No (e.g. HP-01-XX-1234)"
          value={newReg}
          onChange={(e) => setNewReg(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option>Volvo Multi-Axle AC Sleeper</option>
          <option>Luxury AC Semi-Sleeper</option>
          <option>Premium AC Seater</option>
          <option>Deluxe Non-AC Seater</option>
        </select>
        <input
          type="number"
          min={10}
          max={60}
          value={newCap}
          onChange={(e) => setNewCap(Number(e.target.value))}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-saffron px-4 py-2 text-sm font-bold text-white hover:bg-saffron-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Bus</span>
        </button>
      </form>

      {/* Search + TanStack Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 max-w-sm rounded-xl border border-slate-200 px-3 py-2">
          <Search className="h-4 w-4 text-ink-muted" />
          <input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search fleet..."
            className="w-full text-sm focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-ink-muted">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <th key={header.id} className="px-4 py-3 font-bold">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
