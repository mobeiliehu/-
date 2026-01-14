import React, { useCallback, useEffect, useMemo, useState } from 'react';

type RateMap = Record<string, number>;

type CurrencyOption = {
  code: string;
  label: string;
  symbol: string;
};

const currencyOptions: CurrencyOption[] = [
  { code: 'CNY', label: '人民币', symbol: '¥' },
  { code: 'USD', label: '美元', symbol: '$' },
  { code: 'JPY', label: '日元', symbol: '¥' },
  { code: 'EUR', label: '欧元', symbol: '€' },
  { code: 'AED', label: '中东货币（阿联酋迪拉姆）', symbol: 'د.إ' },
  { code: 'SGD', label: '新币（新加坡元）', symbol: 'S$' },
  { code: 'GBP', label: '英镑', symbol: '£' },
];

const decimalFormatter = (value: number) => value.toFixed(4);

const computeDxy = (rates: RateMap) => {
  const eurUsd = 1 / rates.EUR;
  const usdJpy = rates.JPY;
  const gbpUsd = 1 / rates.GBP;
  const usdCad = rates.CAD;
  const usdSek = rates.SEK;
  const usdChf = rates.CHF;

  const dxy = 50.14348112
    * Math.pow(eurUsd, -0.576)
    * Math.pow(usdJpy, 0.136)
    * Math.pow(gbpUsd, -0.119)
    * Math.pow(usdCad, 0.091)
    * Math.pow(usdSek, 0.042)
    * Math.pow(usdChf, 0.036);

  return dxy;
};

const App: React.FC = () => {
  const [rates, setRates] = useState<RateMap | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [baseCurrency, setBaseCurrency] = useState<string>('CNY');
  const [amount, setAmount] = useState<string>('100');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchRates = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!response.ok) {
        throw new Error('无法获取汇率数据');
      }
      const data = await response.json();
      if (data.result !== 'success') {
        throw new Error(data['error-type'] || '汇率接口返回异常');
      }

      setRates(data.rates as RateMap);
      setLastUpdated(data.time_last_update_utc || '');
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : '加载汇率失败');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates();
    const interval = window.setInterval(fetchRates, 5 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [fetchRates]);

  const parsedAmount = Number(amount);
  const isAmountValid = !Number.isNaN(parsedAmount) && amount.trim() !== '';

  const conversionRows = useMemo(() => {
    if (!rates) return [];
    return currencyOptions.map(option => {
      const fromRate = rates[baseCurrency];
      const toRate = rates[option.code];
      if (!fromRate || !toRate) {
        return { ...option, rate: null, value: null };
      }
      const rate = toRate / fromRate;
      const value = isAmountValid ? parsedAmount * rate : null;
      return { ...option, rate, value };
    });
  }, [rates, baseCurrency, isAmountValid, parsedAmount]);

  const usdIndex = useMemo(() => {
    if (!rates) return null;
    const required = ['EUR', 'JPY', 'GBP', 'CAD', 'SEK', 'CHF'];
    const hasAll = required.every(code => typeof rates[code] === 'number');
    if (!hasAll) return null;
    return computeDxy(rates);
  }, [rates]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold">实时货币汇率换算工具</h1>
          <p className="text-sm text-slate-500 mt-2">
            覆盖人民币、美元、日元、欧元、中东货币（AED）、新币、英镑，汇率实时刷新，金额自动换算到小数点后四位。
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        <section className="grid gap-4 lg:grid-cols-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold">实时汇率概览</h2>
            <p className="text-sm text-slate-500 mt-1">数据来源：open.er-api.com（USD 基准）</p>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <div className="flex items-center justify-between">
                <span>最新更新时间</span>
                <span className="font-medium text-slate-800">{lastUpdated || '加载中...'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>美元指数 (DXY)</span>
                <span className="font-semibold text-indigo-600">
                  {usdIndex ? decimalFormatter(usdIndex) : '计算中...'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchRates}
              className="mt-5 w-full rounded-lg bg-indigo-600 text-white py-2 text-sm font-semibold hover:bg-indigo-700 transition"
            >
              手动刷新汇率
            </button>
            {error && (
              <div className="mt-4 text-sm text-red-600">{error}</div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-semibold">换算设置</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="flex flex-col text-sm font-medium text-slate-700">
                输入金额
                <input
                  type="number"
                  inputMode="decimal"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className="mt-2 rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
                />
              </label>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                选择基准货币
                <select
                  value={baseCurrency}
                  onChange={(event) => setBaseCurrency(event.target.value)}
                  className="mt-2 rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
                >
                  {currencyOptions.map(option => (
                    <option key={option.code} value={option.code}>
                      {option.label} ({option.code})
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {!isAmountValid && (
              <p className="mt-3 text-sm text-amber-600">请输入有效数字以自动换算。</p>
            )}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">实时汇率与换算结果</h2>
            <span className="text-xs text-slate-500">精确到小数点后四位</span>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="py-2">币种</th>
                  <th className="py-2">实时汇率</th>
                  <th className="py-2">换算结果</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {conversionRows.map(row => (
                  <tr key={row.code} className="text-slate-700">
                    <td className="py-3 font-medium">{row.label} ({row.code})</td>
                    <td className="py-3">
                      {row.rate ? decimalFormatter(row.rate) : '—'}
                    </td>
                    <td className="py-3">
                      {row.value !== null ? `${row.symbol}${decimalFormatter(row.value)}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {isLoading && (
              <p className="mt-4 text-sm text-slate-500">正在更新实时汇率...</p>
            )}
          </div>
        </section>

        <section className="text-xs text-slate-500">
          <p>说明：汇率数据每 5 分钟自动刷新，支持手动刷新。美元指数基于 DXY 权重公式实时计算。</p>
        </section>
      </main>
    </div>
  );
};

export default App;
