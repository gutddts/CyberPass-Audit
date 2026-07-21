import { useState, useEffect } from 'react';
import { getUsers, createUser, updateUser, deleteUser } from '../api/users';
import type { User } from '../types';
import toast from 'react-hot-toast';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    role: 'user' as 'user' | 'admin',
    is_active: true,
  });

  useEffect(() => {
    loadUsers();
  }, [page, search]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers(page, 20, search || undefined);
      setUsers(data.users || []);
      setTotalPages(data.pagination.totalPages);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadUsers();
  };

  const resetForm = () => {
    setFormData({ email: '', username: '', password: '', role: 'user', is_active: true });
    setEditUser(null);
  };

  const handleCreate = async () => {
    if (!formData.email || !formData.username || !formData.password) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      await createUser(formData);
      toast.success('User created successfully');
      setShowCreateModal(false);
      resetForm();
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create user');
    }
  };

  const handleUpdate = async () => {
    if (!editUser) return;
    try {
      const updateData: any = {};
      if (formData.email) updateData.email = formData.email;
      if (formData.username) updateData.username = formData.username;
      if (formData.password) updateData.password = formData.password;
      if (formData.role) updateData.role = formData.role;
      updateData.is_active = formData.is_active;

      await updateUser(editUser.id, updateData);
      toast.success('User updated successfully');
      setEditUser(null);
      resetForm();
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to update user');
    }
  };

  const handleDelete = async (user: User) => {
    if (!confirm(`Delete user "${user.username}"? This cannot be undone.`)) return;
    try {
      await deleteUser(user.id);
      toast.success('User deleted');
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to delete user');
    }
  };

  const openEdit = (user: User) => {
    setEditUser(user);
    setFormData({
      email: user.email,
      username: user.username,
      password: '',
      role: user.role,
      is_active: user.is_active,
    });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const Modal = ({ title, onClose, onSubmit, submitLabel }: {
    title: string;
    onClose: () => void;
    onSubmit: () => void;
    submitLabel: string;
  }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-md bg-dark-900 border border-dark-700 rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-dark-700">
          <h3 className="text-lg font-semibold text-dark-100">{title}</h3>
          <button onClick={onClose} className="p-1 rounded text-dark-400 hover:text-dark-200">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-1">Email</label>
            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-1">Username</label>
            <input type="text" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-1">
              Password {editUser && '(leave blank to keep current)'}
            </label>
            <input type="password" value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="input-field" placeholder={editUser ? 'Leave blank to keep' : 'Min 6 characters'} />
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-1">Role</label>
            <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value as 'user' | 'admin' })}
              className="input-field">
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {editUser && (
            <div className="flex items-center gap-2">
              <input type="checkbox" id="is_active" checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="rounded bg-dark-700 border-dark-600 text-cyber-500 focus:ring-cyber-500" />
              <label htmlFor="is_active" className="text-sm text-dark-300">Active</label>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 p-6 border-t border-dark-700">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={onSubmit} className="btn-primary">{submitLabel}</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-container">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-100">User Management</h1>
          <p className="text-dark-400 mt-1">Manage system users and their roles</p>
        </div>
        <button onClick={() => { resetForm(); setShowCreateModal(true); }} className="btn-primary">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add User
          </span>
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by email or username..."
          className="input-field max-w-md"
        />
        <button type="submit" className="btn-secondary">Search</button>
        {search && (
          <button type="button" onClick={() => { setSearch(''); setPage(1); }} className="btn-secondary">Clear</button>
        )}
      </form>

      {/* Users table */}
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <svg className="w-6 h-6 text-cyber-400 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 text-dark-500">
            <p>No users found.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-700">
                    <th className="table-header">Username</th>
                    <th className="table-header">Email</th>
                    <th className="table-header">Role</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Created</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-dark-800/30 transition-colors">
                      <td className="table-cell font-medium">{user.username}</td>
                      <td className="table-cell text-dark-400">{user.email}</td>
                      <td className="table-cell">
                        {user.role === 'admin' ? (
                          <span className="badge-blue">Admin</span>
                        ) : (
                          <span className="badge-gray">User</span>
                        )}
                      </td>
                      <td className="table-cell">
                        {user.is_active ? (
                          <span className="badge-green">Active</span>
                        ) : (
                          <span className="badge-red">Inactive</span>
                        )}
                      </td>
                      <td className="table-cell text-dark-400 text-xs">{formatDate(user.created_at)}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(user)} className="p-1.5 rounded text-dark-500 hover:text-cyber-400 hover:bg-dark-700 transition-colors" title="Edit">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                            </svg>
                          </button>
                          <button onClick={() => handleDelete(user)} className="p-1.5 rounded text-dark-500 hover:text-red-400 hover:bg-dark-700 transition-colors" title="Delete">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-dark-700 mt-4">
                <p className="text-sm text-dark-400">Page {page} of {totalPages}</p>
                <div className="flex gap-2">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                    className="btn-secondary text-xs py-1.5 px-3">Previous</button>
                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                    className="btn-secondary text-xs py-1.5 px-3">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create modal */}
      {showCreateModal && (
        <Modal title="Create User" onClose={() => { setShowCreateModal(false); resetForm(); }}
          onSubmit={handleCreate} submitLabel="Create User" />
      )}

      {/* Edit modal */}
      {editUser && (
        <Modal title="Edit User" onClose={() => { setEditUser(null); resetForm(); }}
          onSubmit={handleUpdate} submitLabel="Update User" />
      )}
    </div>
  );
}
