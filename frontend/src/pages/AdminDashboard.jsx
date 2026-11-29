import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import OverviewCards from "../components/OverviewCards";
import Card from "../components/Card";

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <p className="text-gray-500 text-sm">System-wide overview and management.</p>
      </div>

      <OverviewCards lastCard="applications" />

      <Card padding="p-6" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h2 className="font-semibold">User management</h2>
            <p className="text-sm text-gray-500">
              See every candidate and recruiter account, filter by role, and deactivate or reactivate users.
            </p>
          </div>
        </div>
        <Link
          to="/admin/users"
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium"
        >
          Manage users
        </Link>
      </Card>
    </div>
  );
}