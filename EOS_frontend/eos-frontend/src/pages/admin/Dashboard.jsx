import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import StatCard from "../../components/StatCard";
import AnalyticsChart from "../../components/AnalyticsChart";
import RecentApprovals from "../../components/RecentApprovals";
import QuickActions from "../../components/QuickActions";
import ActivityFeed from "../../components/ActivityFeed";
import OnboardingProgress from "../../components/OnboardingProgress";
import NotificationPanel from "../../components/NotificationPanel";

import SkeletonCard from "../../components/loaders/SkeletonCard";

import * as dashboardService from "../../services/dashboardService";

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState([]);
  const [activities, setActivities] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    Promise.all([
      dashboardService.getStats(),
      dashboardService.getAnalytics(),
      dashboardService.getRecentActivities(5),
      dashboardService.getRecentApprovals(5),
      dashboardService.getOnboardingProgress(),
    ])
      .then(([statsData, analyticsData, activitiesData, approvalsData, progressData]) => {
        setStats(statsData);
        setAnalytics(Array.isArray(analyticsData) ? analyticsData : []);
        setActivities(Array.isArray(activitiesData) ? activitiesData : []);
        setApprovals(Array.isArray(approvalsData) ? approvalsData : []);
        setProgress(Array.isArray(progressData) ? progressData : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
  };
  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <motion.div className="space-y-8" variants={container} initial="hidden" animate="show">
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <StatCard
          featured
          to="/admin/employees"
          title="Total Employees"
          value={stats?.totalEmployees ?? "0"}
          change="Active employees"
        />
        <StatCard
          to="/admin/approvals"
          title="Pending Approvals"
          value={stats?.pendingApprovals ?? "0"}
          change="Needs attention"
          changeColor="text-warning"
        />
        <StatCard
          to="/admin/workflow"
          title="Active Workflows"
          value={stats?.activeWorkflows ?? "0"}
          change="Running smoothly"
          changeColor="text-brand"
        />
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 h-[400px]">
          <AnalyticsChart data={analytics} />
        </div>
        <div className="h-[400px]">
          <ActivityFeed activities={activities} />
        </div>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="h-[340px]">
          <OnboardingProgress employees={progress} />
        </div>
        <div className="h-[340px]">
          <RecentApprovals approvals={approvals} />
        </div>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 h-[300px]">
          <QuickActions />
        </div>
        <div className="h-[300px]">
          <NotificationPanel />
        </div>
      </motion.div>
    </motion.div>
  );
}

export default Dashboard;
