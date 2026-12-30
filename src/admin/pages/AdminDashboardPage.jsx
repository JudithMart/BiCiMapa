import AdminDashboard from "../components/Dashboard/AdminDashboard";
import {
  getDashboardStats,
  getChallengeProgress,
  getVisitsByPlace,
} from "../../services/admin.service";
import React, { useEffect, useState } from "react";
import LoadingScreen from "../../user/components/LoadingScreen";

import {
  getVisitsByPlaceMonthly,
  getPremiumUsersReport,
} from "../../services/admin_reports.service";

import { generateGeneralMonthlyReportPDF } from "../utils/Generategeneralmonthlyreportpdf";
import { showMessage } from "../../lib/dialogs";

function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [challengeUsers, setChallengeUsers] = useState([]);
  const [visitsByPlace, setVisitsByPlace] = useState([]);
  const [downloadingReport, setDownloadingReport] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const [dashboard, challenge, places] = await Promise.all([
      getDashboardStats(),
      getChallengeProgress(),
      getVisitsByPlace(),
    ]);

    setStats(dashboard);
    setChallengeUsers(challenge.data);
    setVisitsByPlace(places.data);
  };

  const handleDownloadMonthlyReport = async () => {
    setDownloadingReport(true);

    const [visitsMonthly, premiumReport] = await Promise.all([
      getVisitsByPlaceMonthly(),
      getPremiumUsersReport(),
    ]);

    // Sin todos los datos no se genera: un reporte vacío parecería real
    if (visitsMonthly.error || premiumReport.error) {
      console.error(visitsMonthly.error || premiumReport.error);
      await showMessage("No se pudo generar el reporte, intenta de nuevo.");
      setDownloadingReport(false);
      return;
    }

    generateGeneralMonthlyReportPDF({
      visitsByPlace: visitsMonthly.data,
      premiumUsersReport: premiumReport.data,
    });

    setDownloadingReport(false);
  };

  if (!stats) return <LoadingScreen />;
  return (
    <div>
      <AdminDashboard
        stats={stats}
        challengeUsers={challengeUsers}
        visitsByPlace={visitsByPlace}
        onDownloadMonthlyReport={handleDownloadMonthlyReport}
        downloadingReport={downloadingReport}
      />
    </div>
  );
}

export default AdminDashboardPage;
