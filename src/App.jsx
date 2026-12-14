import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Shell from './components/Shell.jsx';
import Home from './pages/home/Home.jsx';
import Landing from './pages/Landing.jsx';
import Notifications from './pages/Notifications.jsx';

import RepHome from './pages/rep/Home.jsx';
import CheckIn from './pages/rep/CheckIn.jsx';
import NewReport from './pages/rep/NewReport.jsx';
import RepReports from './pages/rep/Reports.jsx';
import WeeklyPlan from './pages/rep/WeeklyPlan.jsx';
import Territory from './pages/rep/Territory.jsx';
import RepTasks from './pages/rep/Tasks.jsx';
import RepProposals from './pages/rep/Proposals.jsx';
import Commissions from './pages/rep/Commissions.jsx';
import Performance from './pages/rep/Performance.jsx';
import RepMore from './pages/rep/More.jsx';

import Dashboard from './pages/coord/Dashboard.jsx';
import RepPerformance from './pages/coord/RepPerformance.jsx';
import CoordReports from './pages/coord/Reports.jsx';
import Plans from './pages/coord/Plans.jsx';
import Territories from './pages/coord/Territories.jsx';
import Hospitals from './pages/coord/Hospitals.jsx';
import CoordProposals from './pages/coord/Proposals.jsx';
import CoordTasks from './pages/coord/Tasks.jsx';
import CoordMore from './pages/coord/More.jsx';

import MgrDashboard from './pages/manager/Dashboard.jsx';
import MgrTeam from './pages/manager/Team.jsx';
import MgrReports from './pages/manager/Reports.jsx';
import MgrPlans from './pages/manager/Plans.jsx';
import MgrProposals from './pages/manager/Proposals.jsx';
import MgrTasks from './pages/manager/Tasks.jsx';
import MgrPurchaseOrders from './pages/manager/PurchaseOrders.jsx';
import MgrCommissions from './pages/manager/Commissions.jsx';
import MgrMore from './pages/manager/More.jsx';

import GMShell from './pages/gm/GMShell.jsx';
import { GeneralLayout } from './pages/general/shared.jsx';
import GeneralDashboard from './pages/general/Dashboard.jsx';
import GeneralTeams from './pages/general/Teams.jsx';
import GeneralReports from './pages/general/Reports.jsx';
import GeneralPurchaseOrders from './pages/general/PurchaseOrders.jsx';
import GeneralTasks from './pages/general/Tasks.jsx';
import GeneralCommissions from './pages/general/Commissions.jsx';
import GeneralMore from './pages/general/More.jsx';
import GMStructure from './pages/gm/Structure.jsx';
import { UsersPage as GMUsers } from './pages/gm/Pages.jsx';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/demo" element={<Landing />} />
        <Route path="/rep" element={<Shell role="rep" />}>
          <Route index element={<RepHome />} />
          <Route path="check-in" element={<CheckIn />} />
          <Route path="report/new" element={<NewReport />} />
          <Route path="reports" element={<RepReports />} />
          <Route path="plan" element={<WeeklyPlan />} />
          <Route path="territory" element={<Territory />} />
          <Route path="tasks" element={<RepTasks />} />
          <Route path="proposals" element={<RepProposals />} />
          <Route path="commissions" element={<Commissions />} />
          <Route path="performance" element={<Performance />} />
          <Route path="notifications" element={<Notifications role="rep" />} />
          <Route path="more" element={<RepMore />} />
        </Route>
        <Route path="/coordinator" element={<Shell role="coordinator" />}>
          <Route index element={<Dashboard />} />
          <Route path="reps" element={<RepPerformance />} />
          <Route path="reports" element={<CoordReports />} />
          <Route path="plans" element={<Plans />} />
          <Route path="territories" element={<Territories />} />
          <Route path="hospitals" element={<Hospitals />} />
          <Route path="proposals" element={<CoordProposals />} />
          <Route path="tasks" element={<CoordTasks />} />
          <Route path="notifications" element={<Notifications role="coordinator" />} />
          <Route path="more" element={<CoordMore />} />
        </Route>
        <Route path="/manager" element={<Shell role="manager" />}>
          <Route index element={<MgrDashboard />} />
          <Route path="team" element={<MgrTeam />} />
          <Route path="reports" element={<MgrReports />} />
          <Route path="plans" element={<MgrPlans />} />
          <Route path="proposals" element={<MgrProposals />} />
          <Route path="tasks" element={<MgrTasks />} />
          <Route path="purchase-orders" element={<MgrPurchaseOrders />} />
          <Route path="commissions" element={<MgrCommissions />} />
          <Route path="notifications" element={<Notifications role="manager" />} />
          <Route path="more" element={<MgrMore />} />
        </Route>
        <Route path="/general" element={<GeneralLayout />}>
          <Route index element={<GeneralDashboard />} />
          <Route path="teams" element={<GeneralTeams />} />
          <Route path="reports" element={<GeneralReports />} />
          <Route path="purchase-orders" element={<GeneralPurchaseOrders />} />
          <Route path="tasks" element={<GeneralTasks />} />
          <Route path="commissions" element={<GeneralCommissions />} />
          <Route path="notifications" element={<Notifications role="general" />} />
          <Route path="more" element={<GeneralMore />} />
        </Route>
        <Route path="/gm" element={<GMShell />}>
          <Route index element={<GMStructure />} />
          <Route path="users" element={<GMUsers />} />
          <Route path="*" element={<Navigate to="/gm" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
