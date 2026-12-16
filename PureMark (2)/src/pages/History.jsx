import React, { useState, useEffect } from 'react';
import { Filter, CheckCircle, XCircle, Search, QrCode, Calendar, Download } from 'lucide-react';
import { historyService } from '../services/historyService';
import './History.css';

function History() {
  const [historyData, setHistoryData] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      const data = await historyService.getHistory();
      setHistoryData(data);
    };
    fetchHistory();
  }, []);

  const [methodFilter, setMethodFilter] = useState('All'); // 'All', 'QR Scan', 'Manual Entry'
  const [resultFilter, setResultFilter] = useState('All'); // 'All', 'Authentic', 'Fake'

  // Apply filters
  const filteredHistory = historyData.filter(item => {
    const matchMethod = methodFilter === 'All' || item.method === methodFilter;
    const matchResult = resultFilter === 'All' || item.result === resultFilter;
    return matchMethod && matchResult;
  });

  const exportToCSV = () => {
    const headers = ['ID,Product Serial ID,Method,Result,Date,Time'];
    const csvRows = filteredHistory.map(row => 
      `${row.id},${row.serial},${row.method},${row.result},"${row.date}","${row.time}"`
    );
    const csvContent = headers.concat(csvRows).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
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
                  className={`filter-btn ${methodFilter === 'QR Scan' ? 'active' : ''}`}
                  onClick={() => setMethodFilter('QR Scan')}
                ><QrCode size={14} /> QR</button>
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
            <button className="btn btn-outline flex-center-gap" onClick={exportToCSV}>
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        {/* History Table */}
        <div className="table-responsive">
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
                        {record.method === 'QR Scan' ? <QrCode size={14} /> : <Search size={14} />}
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
        </div>
        
        {/* Pagination summary (visual only) */}
        <div className="history-footer">
          <span className="text-muted">Showing {filteredHistory.length} of {historyData.length} records</span>
        </div>

      </div>
    </div>
  );
}

export default History;
