import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Filter, CheckCircle, XCircle, Search, QrCode, Calendar, Download, Loader, AlertTriangle } from 'lucide-react';
import { historyService } from '../services/historyService';
import './History.css';

function History() {
  const [historyData, setHistoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await historyService.getHistory();
      setHistoryData(data);
    } catch (err) {
      console.error('Failed to fetch history:', err);
      setError(err.message || 'Failed to load transaction history records.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const [methodFilter, setMethodFilter] = useState('All'); // 'All', 'QR', 'NFC', 'Manual Entry'
  const [resultFilter, setResultFilter] = useState('All'); // 'All', 'Authentic', 'Fake'

  // Apply filters via highly efficient useMemo
  const filteredHistory = useMemo(() => {
    return historyData.filter(item => {
      const m = (item.method || '').toLowerCase();
      const matchMethod =
        methodFilter === 'All' ||
        (methodFilter === 'QR' && m.includes('qr')) ||
        (methodFilter === 'NFC' && m.includes('nfc')) ||
        item.method === methodFilter;
      const matchResult = resultFilter === 'All' || item.result === resultFilter;
      return matchMethod && matchResult;
    });
  }, [historyData, methodFilter, resultFilter]);

  // Robust CSV exporter that safely escapes delimiters and special characters
  const exportToCSV = () => {
    if (filteredHistory.length === 0) return;

    const escapeCSV = (str) => {
      if (str === null || str === undefined) return '';
      const val = String(str);
      if (val.includes(',') || val.includes('"') || val.includes('\n') || val.includes('\r')) {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val;
    };

    const headers = ['ID', 'Product Serial ID', 'Method', 'Result', 'Date', 'Time'];
    const csvRows = [
      headers.join(','),
      ...filteredHistory.map(row => 
        [
          escapeCSV(row.id),
          escapeCSV(row.serial),
          escapeCSV(row.method),
          escapeCSV(row.result),
          escapeCSV(row.date),
          escapeCSV(row.time)
        ].join(',')
      )
    ];
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'puremark_history.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="history-wrapper animate-fade-in">
      <div className="history-header">
        <h1>Transaction History</h1>
        <p>A complete log of your verifications and interactions.</p>
      </div>

      <div className="history-container glass-panel">
        
        {/* Filters Section */}
        <div className="filters-section">
          <div className="filters-left" style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div className="filter-group">
              <label><Filter size={16} /> Filter by Method:</label>
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${methodFilter === 'All' ? 'active' : ''}`}
                  onClick={() => setMethodFilter('All')}
                >All</button>
                <button 
                  className={`filter-btn ${methodFilter === 'QR' ? 'active' : ''}`}
                  onClick={() => setMethodFilter('QR')}
                ><QrCode size={14} /> QR</button>
                <button 
                  className={`filter-btn ${methodFilter === 'NFC' ? 'active' : ''}`}
                  onClick={() => setMethodFilter('NFC')}
                >NFC</button>
                <button 
                  className={`filter-btn ${methodFilter === 'Manual Entry' ? 'active' : ''}`}
                  onClick={() => setMethodFilter('Manual Entry')}
                ><Search size={14} /> Manual</button>
              </div>
            </div>

            <div className="filter-group">
              <label><Filter size={16} /> Filter by Result:</label>
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${resultFilter === 'All' ? 'active' : ''}`}
                  onClick={() => setResultFilter('All')}
                >All</button>
                <button 
                  className={`filter-btn ${resultFilter === 'Authentic' ? 'active' : ''}`}
                  onClick={() => setResultFilter('Authentic')}
                ><CheckCircle size={14} /> Authentic</button>
                <button 
                  className={`filter-btn ${resultFilter === 'Fake' ? 'active' : ''}`}
                  onClick={() => setResultFilter('Fake')}
                ><XCircle size={14} /> Fake</button>
              </div>
            </div>
          </div>
          
          <div className="filters-right">
            <button 
              className="btn btn-outline flex-center-gap" 
              onClick={exportToCSV}
              disabled={filteredHistory.length === 0}
            >
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="error-message" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', margin: '2rem 0' }}>
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {/* History Table */}
        <div className="table-responsive">
          {isLoading ? (
            <div className="workspace-empty-container" style={{ minHeight: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <Loader className="spinner gold-icon animate-pulse" size={32} />
              <p style={{ marginTop: '1rem' }}>Loading transaction records from the ledger...</p>
            </div>
          ) : (
            <table className="history-table">
              <thead>
                <tr>
                  <th>Product Serial ID</th>
                  <th>Method</th>
                  <th>Result</th>
                  <th>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((record) => (
                    <tr key={record.id} className="animate-slide-up" style={{ animationDuration: '0.4s' }}>
                      <td className="font-mono serial-cell">{record.serial}</td>
                      <td>
                        <span className="method-badge">
                          {(record.method || '').toLowerCase().includes('qr') ? <QrCode size={14} /> : <Search size={14} />}
                          {record.method}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${record.result.toLowerCase()}`}>
                          {record.result === 'Authentic' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                          {record.result}
                        </span>
                      </td>
                      <td className="datetime-cell">
                        <Calendar size={14} className="text-muted" />
                        <div>
                          <span className="date-text">{record.date}</span>
                          <span className="time-text text-muted">{record.time}</span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="empty-state">
                      No verification records found matching the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Pagination summary (visual only) */}
        {!isLoading && (
          <div className="history-footer">
            <span className="text-muted">Showing {filteredHistory.length} of {historyData.length} records</span>
          </div>
        )}

      </div>
    </div>
  );
}

export default History;
