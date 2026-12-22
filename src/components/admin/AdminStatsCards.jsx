import React from 'react';
import { Film, IndianRupee, Layers, ShoppingBag } from 'lucide-react';
import { formatINR } from '../../lib/format';

export function AdminStatsCards({ overview, stackCount = 0 }) {
  const totalVideos = Number(overview?.totalVideos ?? 0);
  const paidVideos = Number(overview?.paidVideos ?? 0);
  const freeVideos = Number(overview?.freeVideos ?? 0);
  const totalPurchases = Number(overview?.totalPurchases ?? 0);
  const totalRevenue = Number(overview?.totalRevenue ?? 0);

  return (
    <section
      aria-label="Studio Analytics Overview"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* Total Videos */}
      <div className="card-wellness rounded-2xl p-5 transition card-wellness-hover">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-[#52645D] uppercase">
            Total Videos
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#0F5132]">
            <Film className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-mono-stat text-3xl font-bold text-[#11221B]">{totalVideos}</p>
        <p className="mt-1 text-xs text-[#52645D]">
          {paidVideos} Paid • {freeVideos} Free episodes
        </p>
      </div>

      {/* Category Stacks */}
      <div className="card-wellness rounded-2xl p-5 transition card-wellness-hover">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-[#52645D] uppercase">
            Health Stacks
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F9FF] text-[#0369A1]">
            <Layers className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-mono-stat text-3xl font-bold text-[#11221B]">{stackCount}</p>
        <p className="mt-1 text-xs text-[#52645D]">
          Knee Pain, Arm Pain, Gut Health &amp; more
        </p>
      </div>

      {/* Total Purchases */}
      <div className="card-wellness rounded-2xl p-5 transition card-wellness-hover">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-[#52645D] uppercase">
            Total Unlocks
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#15803D]">
            <ShoppingBag className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-mono-stat text-3xl font-bold text-[#11221B]">{totalPurchases}</p>
        <p className="mt-1 text-xs text-[#52645D]">Viewer main-video unlocks</p>
      </div>

      {/* Total Revenue */}
      <div className="card-wellness rounded-2xl p-5 transition card-wellness-hover border-[#F59E0B]/30 bg-gradient-to-br from-white to-[#FFFBEB]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-[#92400E] uppercase">
            Total Revenue
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#D97706]">
            <IndianRupee className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-mono-stat text-3xl font-bold text-[#B45309]">
          {formatINR(totalRevenue)}
        </p>
        <p className="mt-1 text-xs text-[#78350F]/80">Gross creator earnings (INR)</p>
      </div>
    </section>
  );
}
