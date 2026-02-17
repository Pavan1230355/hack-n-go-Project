import { useState, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { getAnalyticsDaily, getAnalyticsSummary } from "./api";

const Dashboard = () => {
  const [dailyData, setDailyData] = useState([]);
  const [summary, setSummary] = useState({ totalSearches: 0, totalDocuments: 0, searchesToday: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [daily, summaryData] = await Promise.all([
          getAnalyticsDaily(),
          getAnalyticsSummary()
        ]);
        setDailyData(daily);
        setSummary(summaryData);
      } catch (error) {
        console.error("Failed to load analytics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <div className="dashboard-loading">Loading analytics...</div>;
  }

  return (
    <div className="dashboard">
      <h2>Analytics Dashboard</h2>
      
      <div className="summary-cards">
        <div className="summary-card">
          <h3>{summary.totalSearches}</h3>
          <p>Total Searches</p>
        </div>
        <div className="summary-card">
          <h3>{summary.totalDocuments}</h3>
          <p>Total Documents</p>
        </div>
        <div className="summary-card">
          <h3>{summary.searchesToday}</h3>
          <p>Searches Today</p>
        </div>
      </div>

      <div className="chart-section">
        <h3>Searches per Day (Last 7 Days)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="searches" stroke="#2563eb" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-section">
        <h3>Uploads per Day (Last 7 Days)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="uploads" fill="#059669" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
