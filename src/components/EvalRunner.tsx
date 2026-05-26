import { useState } from 'react';
import { EVAL_CASES } from '../eval/cases';
import type { EvalCase } from '../eval/cases';

interface EvalResult {
  testCase: EvalCase;
  passed: boolean;
  reason?: string;
  ran: boolean;
}

export function EvalRunner() {
  const [results, setResults] = useState<EvalResult[]>(
    EVAL_CASES.map(c => ({ testCase: c, passed: false, ran: false }))
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const evaluateCase = (testCase: EvalCase, resultsData: any[]): true | string => {
    if (!resultsData || resultsData.length === 0) {
      return "No results returned";
    }
  
    const topResult = resultsData[0];
  
    if (testCase.expectType === "airport") {
      if (topResult.type !== "airport") return `Expected type airport, got ${topResult.type}`;
      if (testCase.expectIATA && topResult.iata !== testCase.expectIATA) return `Expected IATA ${testCase.expectIATA}, got ${topResult.iata}`;
      if (testCase.expectNotContains) {
        const iatas = resultsData.map(r => r.iata);
        for (const notIata of testCase.expectNotContains) {
          if (iatas.includes(notIata)) return `Result incorrectly contained ${notIata}`;
        }
      }
    } 
    else if (testCase.expectType === "metro") {
      if (topResult.type !== "metro") return `Expected type metro, got ${topResult.type}`;
      if (testCase.expectMetro && topResult.metro_code !== testCase.expectMetro) return `Expected Metro ${testCase.expectMetro}, got ${topResult.metro_code}`;
      if (testCase.expectContains) {
        const iatas = topResult.airports.map((a: any) => a.iata);
        for (const iata of testCase.expectContains) {
          if (!iatas.includes(iata)) return `Metro did not contain expected IATA ${iata}`;
        }
      }
    }
    else if (testCase.expectType === "disambiguation") {
      if (topResult.type !== "disambiguation") return `Expected type disambiguation, got ${topResult.type}`;
      if (testCase.expectOptionCount && topResult.options.length !== testCase.expectOptionCount) {
        return `Expected ${testCase.expectOptionCount} options, got ${topResult.options.length}`;
      }
    }
    else if (testCase.expectType === "airport_list") {
      const topIatas = resultsData.map(r => r.iata);
      if (testCase.expectContains) {
        for (const iata of testCase.expectContains) {
          if (!topIatas.includes(iata)) return `List did not contain expected IATA ${iata}`;
        }
      }
      if (testCase.expectNotContains) {
        for (const iata of testCase.expectNotContains) {
          if (topIatas.includes(iata)) return `List incorrectly contained IATA ${iata}`;
        }
      }
      if (testCase.expectCountry) {
        for (const r of resultsData) {
          if (r.type === "airport" && r.country_code !== testCase.expectCountry) {
            return `List contained airport from wrong country: ${r.iata} (${r.country_code})`;
          }
        }
      }
    }
  
    return true;
  };

  const runAll = async () => {
    setIsRunning(true);
    setResults(prev => prev.map(p => ({ ...p, ran: false, passed: false, reason: undefined })));

    const newResults: EvalResult[] = [];

    for (let i = 0; i < EVAL_CASES.length; i++) {
      const testCase = EVAL_CASES[i];
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '/api';
        const res = await fetch(`${apiUrl}/search?q=${encodeURIComponent(testCase.query)}`);
        if (!res.ok) throw new Error(`API error ${res.status}`);
        const data = await res.json();
        
        const pass = evaluateCase(testCase, data.results);
        
        newResults.push({
          testCase,
          passed: pass === true,
          reason: pass === true ? undefined : pass as string,
          ran: true
        });

      } catch (err: any) {
        newResults.push({
          testCase,
          passed: false,
          reason: err.message,
          ran: true
        });
      }

      setResults([...newResults, ...EVAL_CASES.slice(i + 1).map(c => ({ testCase: c, passed: false, ran: false }))]);
    }
    setIsRunning(false);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          padding: '10px 16px',
          background: '#0ea5e9',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 600,
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
        }}
      >
        Run Evaluations
      </button>
    );
  }

  const passedCount = results.filter(r => r.ran && r.passed).length;
  const failedCount = results.filter(r => r.ran && !r.passed).length;
  const totalRan = results.filter(r => r.ran).length;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '400px',
      maxHeight: '600px',
      background: 'white',
      borderRadius: '12px',
      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      display: 'flex',
      flexDirection: 'column',
      border: '1px solid #e2e8f0',
      zIndex: 1000
    }}>
      <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: '1.125rem', color: '#0f172a' }}>Eval Runner</h3>
        <button 
          onClick={() => setIsOpen(false)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#64748b' }}
        >
          ✕
        </button>
      </div>

      <div style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center', background: '#f8fafc' }}>
        <button
          onClick={runAll}
          disabled={isRunning}
          style={{
            padding: '8px 16px',
            background: isRunning ? '#94a3b8' : '#0ea5e9',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: isRunning ? 'not-allowed' : 'pointer',
            fontWeight: 500
          }}
        >
          {isRunning ? 'Running...' : 'Run All Cases'}
        </button>
        
        {totalRan > 0 && (
          <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>
            <span style={{ color: '#16a34a' }}>{passedCount} Passed</span>
            <span style={{ margin: '0 4px', color: '#cbd5e1' }}>|</span>
            <span style={{ color: '#dc2626' }}>{failedCount} Failed</span>
          </div>
        )}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {results.map((r, i) => (
          <div 
            key={i} 
            style={{ 
              padding: '12px', 
              borderRadius: '8px', 
              background: r.ran ? (r.passed ? '#f0fdf4' : '#fef2f2') : '#f1f5f9',
              border: `1px solid ${r.ran ? (r.passed ? '#bbf7d0' : '#fecaca') : '#e2e8f0'}`
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: r.reason ? '4px' : '0' }}>
              <strong style={{ color: '#334155' }}>"{r.testCase.query}"</strong>
              {r.ran ? (
                <span style={{ color: r.passed ? '#16a34a' : '#dc2626', fontWeight: 600, fontSize: '0.875rem' }}>
                  {r.passed ? '✓ PASS' : '✗ FAIL'}
                </span>
              ) : (
                <span style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Pending</span>
              )}
            </div>
            {r.reason && (
              <div style={{ fontSize: '0.875rem', color: '#dc2626', marginTop: '4px' }}>
                {r.reason}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
