"use client";

import * as React from "react";
import { DollarSignIcon, ScaleIcon, TrendingUpIcon, UsersIcon } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartFrame } from "@/components/dashboard/chart-frame";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCount, formatCurrencyUsd, formatPercent } from "@/lib/formatters";
import { analyticsService } from "@/services";
import { DEPARTMENTS, type DepartmentName, type LaborCostAggregate } from "@/types";

export function LaborCostView() {
  useDemoRevision();
  const [department, setDepartment] = React.useState<DepartmentName | "All">("All");

  const laborCosts = analyticsService.getLaborCostAggregates(department);
  const totalBudget = laborCosts.reduce((sum, item) => sum + item.annualBudgetUsd, 0);
  const totalProjected = laborCosts.reduce((sum, item) => sum + item.projectedAnnualSpendUsd, 0);
  const totalVariance = totalProjected - totalBudget;
  const totalHeadcount = laborCosts.reduce((sum, item) => sum + item.headcount, 0);
  const avgCostPerHead = totalHeadcount > 0 ? Math.round(totalProjected / totalHeadcount) : 0;

  const columns: DataTableColumn<LaborCostAggregate>[] = [
    {
      id: "dept",
      header: "Department",
      sortValue: (row) => row.department,
      cell: (row) => <span className="font-medium text-text-primary">{row.department}</span>,
    },
    {
      id: "headcount",
      header: "Headcount",
      align: "right",
      sortValue: (row) => row.headcount,
      cell: (row) => <span className="hids-numeric">{row.headcount}</span>,
    },
    {
      id: "budget",
      header: "Annual Budget",
      align: "right",
      sortValue: (row) => row.annualBudgetUsd,
      cell: (row) => (
        <span className="hids-numeric">{formatCurrencyUsd(row.annualBudgetUsd, true)}</span>
      ),
    },
    {
      id: "projected",
      header: "Projected Spend",
      align: "right",
      sortValue: (row) => row.projectedAnnualSpendUsd,
      cell: (row) => (
        <span className="hids-numeric font-medium">
          {formatCurrencyUsd(row.projectedAnnualSpendUsd, true)}
        </span>
      ),
    },
    {
      id: "variance",
      header: "Variance",
      align: "right",
      sortValue: (row) => row.variancePct,
      cell: (row) => (
        <StatusIndicator
          label={`${row.varianceUsd >= 0 ? "+" : ""}${formatPercent(row.variancePct)}`}
          tone={row.varianceUsd > 0 ? "warning" : "success"}
        />
      ),
    },
    {
      id: "avgCost",
      header: "Avg Cost / Employee",
      align: "right",
      sortValue: (row) => row.avgCostPerEmployeeUsd,
      cell: (row) => (
        <span className="hids-numeric text-text-secondary">
          {formatCurrencyUsd(row.avgCostPerEmployeeUsd)}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L5 · Labor Cost Analytics</Badge>
            <Badge variant="outline">Departmental Rollup · No Individual Salaries</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Labor Cost</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Aggregate annual compensation budgets, burdened spend projections, and variance analysis
            by department. Individual pay records remain strictly hidden.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={department}
            onValueChange={(v) => v && setDepartment(v as DepartmentName | "All")}
          >
            <SelectTrigger aria-label="Filter labor costs by department">
              <SelectValue>{department === "All" ? "All Departments" : department}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Departments</SelectItem>
              {DEPARTMENTS.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Annual Labor Budget"
          value={formatCurrencyUsd(totalBudget, true)}
          supportingText={`${formatCount(totalHeadcount)} scoped employees`}
          icon={<DollarSignIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Projected Spend (Burdened)"
          value={formatCurrencyUsd(totalProjected, true)}
          supportingText="Includes 1.18x benefits multiplier"
          icon={<TrendingUpIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Net Budget Variance"
          value={formatCurrencyUsd(totalVariance, true)}
          supportingText={totalVariance <= 0 ? "Within annual budget" : "Exceeds planned budget"}
          trend={{
            label: totalVariance <= 0 ? "Under Plan" : "Over Plan",
            direction: totalVariance <= 0 ? "up" : "down",
          }}
          icon={<ScaleIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Avg Cost / Employee"
          value={formatCurrencyUsd(avgCostPerHead)}
          supportingText="Aggregate burdened average"
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <ChartFrame
        title="Departmental Budget vs Projected Annual Spend"
        description="Synthetic aggregate labor cost comparison across selected departments."
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={laborCosts} margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="department"
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v: number) => `$${Math.round(v / 1_000_000)}M`}
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(val) => formatCurrencyUsd(Number(val))}
              cursor={{ fill: "var(--surface-muted)" }}
              contentStyle={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                borderRadius: "var(--radius-md)",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar
              dataKey="annualBudgetUsd"
              name="Annual Budget"
              fill="var(--chart-1)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="projectedAnnualSpendUsd"
              name="Projected Spend"
              fill="var(--chart-3)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartFrame>

      <DataTable columns={columns} data={laborCosts} getRowKey={(row) => row.department} />
    </div>
  );
}
