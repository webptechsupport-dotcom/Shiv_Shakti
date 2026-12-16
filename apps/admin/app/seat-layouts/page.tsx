"use client";

import { useMemo, useState } from "react";
import type { SeatDeck, SeatTemplateItem, SeatType } from "@shiv-shakti/types";
import { createSeatLayoutSchema } from "@shiv-shakti/validation";
import { AlertTriangle, CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api";

export default function VisualSeatLayoutBuilderPage() {
  const [name, setName] = useState("Custom 2+1 Sleeper Coach");
  const [layoutType, setLayoutType] = useState("sleeper-2x1");
  const [rowsLower, setRowsLower] = useState(6);
  const [colsLower, setColsLower] = useState(3);
  const [aisleAfterCol, setAisleAfterCol] = useState(0);
  const [activeDeck, setActiveDeck] = useState<SeatDeck>("LOWER");
  const [seatTypeTool, setSeatTypeTool] = useState<SeatType>("SLEEPER");
  const [seats, setSeats] = useState<SeatTemplateItem[]>(() => {
    const initial: SeatTemplateItem[] = [];
    let idx = 1;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 3; c++) {
        initial.push({
          seatNumber: `L${idx++}`,
          deck: "LOWER",
          rowIndex: r,
          colIndex: c,
          seatType: "SLEEPER",
          isWindow: c === 0 || c === 2,
          isLadiesOnly: false,
          priceMultiplierBps: 10500,
        });
      }
    }
    return initial;
  });
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const duplicateSeatNumbers = useMemo(() => {
    const counts = new Map<string, number>();
    seats.forEach((s) => {
      const k = s.seatNumber.trim().toUpperCase();
      counts.set(k, (counts.get(k) || 0) + 1);
    });
    return Array.from(counts.entries())
      .filter(([, count]) => count > 1)
      .map(([num]) => num);
  }, [seats]);

  const toggleGridCell = (rowIndex: number, colIndex: number) => {
    const existing = seats.find(
      (s) =>
        s.deck === activeDeck &&
        s.rowIndex === rowIndex &&
        s.colIndex === colIndex
    );
    if (existing) {
      setSeats((prev) => prev.filter((s) => s !== existing));
      return;
    }

    const prefix = activeDeck === "LOWER" ? "L" : "U";
    const nextNum = `${prefix}${seats.filter((s) => s.deck === activeDeck).length + 1}`;
    setSeats((prev) => [
      ...prev,
      {
        seatNumber: nextNum,
        deck: activeDeck,
        rowIndex,
        colIndex,
        seatType: seatTypeTool,
        isWindow: colIndex === 0 || colIndex === colsLower - 1,
        isLadiesOnly: false,
        priceMultiplierBps: 10000,
      },
    ]);
  };

  const updateSeatNumber = (
    deck: SeatDeck,
    row: number,
    col: number,
    seatNumber: string
  ) => {
    setSeats((prev) =>
      prev.map((s) =>
        s.deck === deck && s.rowIndex === row && s.colIndex === col
          ? { ...s, seatNumber: seatNumber.toUpperCase() }
          : s
      )
    );
  };

  const handleSave = async () => {
    const payload = {
      name,
      layoutType,
      rowsLower,
      colsLower,
      rowsUpper: seats.some((s) => s.deck === "UPPER") ? rowsLower : 0,
      colsUpper: seats.some((s) => s.deck === "UPPER") ? colsLower : 0,
      aisleAfterCol,
      seats,
    };

    const parsed = createSeatLayoutSchema.safeParse(payload);
    if (!parsed.success) {
      setStatusMsg({
        type: "err",
        text: parsed.error.errors[0]?.message || "Validation failed.",
      });
      return;
    }

    try {
      await adminApi.createAdminSeatLayout(parsed.data);
      setStatusMsg({
        type: "ok",
        text: "Seat layout saved to PostgreSQL. Existing trip inventories remain isolated.",
      });
    } catch (e) {
      setStatusMsg({
        type: "err",
        text:
          e instanceof Error
            ? e.message
            : "Validated locally, but could not reach backend API.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          Visual Seat Layout Builder
        </h1>
        <p className="text-xs text-ink-muted">
          Click grid cells to add/remove seats, rename seat numbers, configure
          aisle &amp; decks, and validate duplicates before saving.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4">
          <div>
            <label className="mb-1 block text-xs font-bold">Layout Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Rows</label>
              <input
                type="number"
                min={1}
                max={15}
                value={rowsLower}
                onChange={(e) => setRowsLower(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Columns</label>
              <input
                type="number"
                min={2}
                max={5}
                value={colsLower}
                onChange={(e) => setColsLower(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Active Deck</label>
              <select
                value={activeDeck}
                onChange={(e) => setActiveDeck(e.target.value as SeatDeck)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="LOWER">Lower Deck</option>
                <option value="UPPER">Upper Deck</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Seat Type</label>
              <select
                value={seatTypeTool}
                onChange={(e) => setSeatTypeTool(e.target.value as SeatType)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="SEATER">Seater</option>
                <option value="SEMI_SLEEPER">Semi-Sleeper</option>
                <option value="SLEEPER">Sleeper</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">
              Aisle After Column (0-indexed)
            </label>
            <input
              type="number"
              min={0}
              max={Math.max(0, colsLower - 2)}
              value={aisleAfterCol}
              onChange={(e) => setAisleAfterCol(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Layout Slug</label>
            <input
              value={layoutType}
              onChange={(e) => setLayoutType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          {duplicateSeatNumbers.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Duplicate seat numbers: {duplicateSeatNumbers.join(", ")}
              </span>
            </div>
          )}

          {statusMsg && (
            <div
              className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
                statusMsg.type === "ok"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {statusMsg.type === "ok" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-saffron px-4 py-3 text-sm font-bold text-white hover:bg-saffron-hover"
          >
            <Save className="h-4 w-4" />
            <span>Validate &amp; Save Layout ({seats.length} seats)</span>
          </button>
        </div>

        {/* Interactive Canvas */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-bold text-navy">
              Live {activeDeck} Deck Blueprint
            </span>
            <span className="text-xs text-ink-muted">
              Click empty slot to add • Click Trash to remove
            </span>
          </div>

          <div className="space-y-3">
            {Array.from({ length: rowsLower }).map((_, r) => (
              <div key={r} className="flex items-center gap-3">
                <span className="w-8 text-xs font-bold text-ink-muted">
                  R{r + 1}
                </span>
                {Array.from({ length: colsLower }).map((__, c) => {
                  const seat = seats.find(
                    (s) =>
                      s.deck === activeDeck &&
                      s.rowIndex === r &&
                      s.colIndex === c
                  );
                  return (
                    <div key={c} className="flex items-center gap-3">
                      {seat ? (
                        <div className="flex items-center gap-1 rounded-xl border-2 border-saffron bg-orange-50 px-2 py-1.5">
                          <input
                            value={seat.seatNumber}
                            onChange={(e) =>
                              updateSeatNumber(activeDeck, r, c, e.target.value)
                            }
                            aria-label={`Seat number row ${r + 1} col ${c + 1}`}
                            className="w-12 bg-transparent text-center text-xs font-extrabold text-navy focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => toggleGridCell(r, c)}
                            aria-label="Remove seat"
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleGridCell(r, c)}
                          className="flex h-9 w-20 items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400 hover:border-saffron hover:text-saffron"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {c === aisleAfterCol && (
                        <div className="w-8 text-center text-[10px] font-bold text-slate-300">
                          AISLE
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
