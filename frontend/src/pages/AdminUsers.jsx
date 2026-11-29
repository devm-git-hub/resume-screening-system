import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Search, Users, Briefcase, UserCheck, UserX } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import DashboardCard from "../components/DashboardCard";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import ConfirmDialog from "../components/ConfirmDialog";

const ROLE_STYLES = {
  candidate: "text-sky-600 bg-sky-50 dark:bg-sky-950",
  recruiter: "text-violet-600 bg-violet-50 dark:bg-violet-950",
  admin: "text-amber-600 bg-amber-50 dark:bg-amber-950",
};

const SELECT_CLASSES =
  "px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent";

export default function AdminUsers() {
  const me = useSelector((state) => state.auth.user);
  const [filters, setFilters] = useState({ search: "", role: "", status: "" });
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [toDeactivate, setToDeactivate] = useState(null); // user the confirm popup is about

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/users", { params: { ...filters, page, limit: 10 } });
      setUsers(data.data);
      setSummary(data.summary);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  // role / status dropdowns reload instantly; the name/email box uses the Search button
  useEffect(() => { fetchUsers(1); }, [filters.role, filters.status]); // eslint-disable-line

  const changeStatus = async (user, isActive) => {
    try {
      await api.patch(`/admin/users/${user._id}/status`, { isActive });
      toast.success(isActive ? `${user.name} was reactivated` : `${user.name} was deactivated`);
      fetchUsers(pagination.page || 1);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update the account");
      return false;
    }
  };

  const columns = [
    {
      key: "user",
      label: "User",
      render: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-gray-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (row) => (
        <span className={`text-xs px-2.5 py-1 rounded-full capitalize ${ROLE_STYLES[row.role] || ""}`}>{row.role}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.isActive === false ? "deactivated" : "active"} />,
    },
    { key: "joined", label: "Joined", render: (row) => new Date(row.createdAt).toLocaleDateString() },
    {
      key: "lastLogin",
      label: "Last login",
      render: (row) => (row.lastLogin ? new Date(row.lastLogin).toLocaleString() : "Never"),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => {
        // admins (including yourself) can't be deactivated
        if (row.role === "admin" || row._id === me?._id) return <span className="text-xs text-gray-400">—</span>;

        return row.isActive === false ? (
          <button
            onClick={() => changeStatus(row, true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-600 border border-emerald-200 dark:border-emerald-900 hover:bg-emerald-50 dark:hover:bg-emerald-950"
          >
            <UserCheck size={14} /> Reactivate
          </button>
        ) : (
          <button
            onClick={() => setToDeactivate(row)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950"
          >
            <UserX size={14} /> Deactivate
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-gray-500 text-sm">View every account, filter by role, and deactivate or reactivate users.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard title="Total Users" value={summary?.total ?? "—"} icon={Users} accent="indigo" />
        <DashboardCard title="Candidates" value={summary?.candidate ?? "—"} icon={UserCheck} accent="green" />
        <DashboardCard title="Recruiters" value={summary?.recruiter ?? "—"} icon={Briefcase} accent="amber" />
        <DashboardCard title="Deactivated" value={summary?.inactive ?? "—"} icon={UserX} accent="rose" />
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 flex flex-wrap gap-3">
        <input
          placeholder="Search by name or email..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && fetchUsers(1)}
          className="flex-1 min-w-[200px] px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent"
        />
        <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} className={SELECT_CLASSES}>
          <option value="">All roles</option>
          <option value="candidate">Candidates</option>
          <option value="recruiter">Recruiters</option>
          <option value="admin">Admins</option>
        </select>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className={SELECT_CLASSES}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Deactivated</option>
        </select>
        <button
          onClick={() => fetchUsers(1)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-sm font-medium"
        >
          <Search size={16} /> {loading ? "Searching..." : "Search"}
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={users}
        pagination={pagination}
        onPageChange={fetchUsers}
        emptyMessage="No users match these filters"
      />

      <ConfirmDialog
        open={!!toDeactivate}
        title="Deactivate account?"
        message={`${toDeactivate?.name} (${toDeactivate?.role}) will be signed out and won't be able to log in until you reactivate the account. Their data is kept.`}
        confirmText="Deactivate"
        busyText="Deactivating..."
        icon={UserX}
        onConfirm={() => changeStatus(toDeactivate, false)}
        onClose={() => setToDeactivate(null)}
      />
    </div>
  );
}