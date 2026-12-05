"use client";

import { useState } from "react";

type FeeType = { id: number; name: string; amount: number; frequency: string };

/** ফি-র ধরন বাছাই করলে টাকার পরিমাণ বসে যায় এবং মাসিক হলে মাস বাছাই দেখায় */
export function FeeFields({
  feeTypes,
  paidKeys,
  defaultMonth,
  labels,
}: {
  feeTypes: FeeType[];
  paidKeys: string[];
  defaultMonth: string;
  labels: Record<"feeType" | "month" | "amount" | "discount" | "payable" | "select" | "alreadyPaid", string>;
}) {
  const [typeId, setTypeId] = useState<string>(feeTypes[0] ? String(feeTypes[0].id) : "");
  const ft = feeTypes.find((f) => String(f.id) === typeId);
  const [amount, setAmount] = useState<number>(ft?.amount ?? 0);
  const [discount, setDiscount] = useState<number>(0);
  const [month, setMonth] = useState(defaultMonth);
  const isPaid = ft?.frequency === "monthly" && paidKeys.includes(`${ft.id}-${month}`);

  return (
    <>
      <div>
        <label className="label">{labels.feeType} *</label>
        <select
          name="fee_type_id"
          required
          className="input"
          value={typeId}
          onChange={(e) => {
            setTypeId(e.target.value);
            const f = feeTypes.find((x) => String(x.id) === e.target.value);
            setAmount(f?.amount ?? 0);
          }}
        >
          <option value="">{labels.select}</option>
          {feeTypes.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name} (৳{f.amount})
            </option>
          ))}
        </select>
      </div>
      {ft?.frequency === "monthly" && (
        <div>
          <label className="label">{labels.month} *</label>
          <input type="month" name="month" required className="input" value={month} onChange={(e) => setMonth(e.target.value)} />
          {isPaid && <p className="mt-1 text-xs font-semibold text-red-600">⚠️ {labels.alreadyPaid}</p>}
        </div>
      )}
      <div>
        <label className="label">{labels.amount} *</label>
        <input
          type="number"
          name="amount"
          min={0}
          step="0.01"
          required
          className="input"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
      </div>
      <div>
        <label className="label">{labels.discount}</label>
        <input
          type="number"
          name="discount"
          min={0}
          step="0.01"
          className="input"
          value={discount}
          onChange={(e) => setDiscount(Number(e.target.value))}
        />
      </div>
      <div className="flex items-end">
        <div className="w-full rounded-lg bg-emerald-50 px-3 py-2 text-sm">
          {labels.payable}: <b className="text-lg text-emerald-700">৳ {Math.max(0, amount - discount)}</b>
        </div>
      </div>
    </>
  );
}
