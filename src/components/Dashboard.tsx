import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, AlertCircle, ArrowUpRight, ArrowDownRight, Download } from 'lucide-react';
import { formatCurrency, cn, exportToExcel } from '@/lib/utils';

interface DashboardProps {
  data: any;
}

export function Dashboard({ data }: DashboardProps) {
  if (!data) return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-zinc-500">
      <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
        <TrendingUp size={32} className="text-zinc-300" />
      </div>
      <p className="text-lg font-medium">No data to display</p>
      <p className="text-sm">Upload a statement to see your financial analytics.</p>
    </div>
  );

  const { 
    summary = { totalIncome: 0, totalExpense: 0, netCashFlow: 0, openingBalance: 0, closingBalance: 0 }, 
    transactions = [], 
    insights = [], 
    bankName = "Unknown Bank", 
    accountNumber = "N/A",
    currency = "INR"
  } = data;

  const chartData = transactions.slice(0, 10).map((t: any) => ({
    name: t.date,
    amount: t.amount,
  }));

  const COLORS = ['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6'];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">{bankName}</h1>
          <p className="text-zinc-500">Account: {accountNumber} • Currency: {currency}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Net Cash Flow</p>
          <p className={cn(
            "text-2xl font-bold",
            summary.netCashFlow >= 0 ? "text-emerald-600" : "text-red-600"
          )}>
            {formatCurrency(summary.netCashFlow, currency)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total Income" 
          value={summary.totalIncome} 
          currency={currency}
          icon={<TrendingUp className="text-emerald-500" size={20} />}
          trend="+12.5%"
          trendUp={true}
        />
        <StatCard 
          label="Total Expenses" 
          value={summary.totalExpense} 
          currency={currency}
          icon={<TrendingDown className="text-red-500" size={20} />}
          trend="+4.2%"
          trendUp={false}
        />
        <StatCard 
          label="Opening Balance" 
          value={summary.openingBalance} 
          currency={currency}
          icon={<DollarSign className="text-zinc-400" size={20} />}
        />
        <StatCard 
          label="Closing Balance" 
          value={summary.closingBalance} 
          currency={currency}
          icon={<DollarSign className="text-zinc-400" size={20} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-zinc-900 mb-6">Transaction History</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#888'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#888'}} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#10b981" fillOpacity={1} fill="url(#colorAmount)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-zinc-900 mb-6">AI Insights</h3>
          <div className="space-y-4">
            {insights?.map((insight: string, i: number) => (
              <div key={i} className="flex gap-3 p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                <AlertCircle className="text-emerald-500 shrink-0" size={18} />
                <p className="text-sm text-zinc-600 leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-zinc-900">Recent Transactions</h3>
          <button 
            onClick={() => exportToExcel(data, `${bankName}_Statement`)}
            className="flex items-center gap-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            <Download size={16} />
            Export Excel
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {transactions.map((t: any, i: number) => (
                <tr key={i} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-zinc-600">{t.date}</td>
                  <td className="px-6 py-4 text-sm font-medium text-zinc-900">{t.description}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold uppercase rounded-md">
                      {t.category || 'Uncategorized'}
                    </span>
                  </td>
                  <td className={cn(
                    "px-6 py-4 text-sm font-bold text-right",
                    t.type === 'DEBIT' ? "text-red-600" : "text-emerald-600"
                  )}>
                    {t.type === 'DEBIT' ? '-' : '+'}{formatCurrency(t.amount, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend, trendUp, currency }: any) {
  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center">
          {icon}
        </div>
        {trend && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
            trendUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
          )}>
            {trendUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {trend}
          </div>
        )}
      </div>
      <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">{label}</p>
      <p className="text-2xl font-bold text-zinc-900 mt-1">{formatCurrency(value, currency)}</p>
    </div>
  );
}
