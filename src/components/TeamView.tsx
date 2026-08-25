import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { TeamMember, UserRole } from '../types';
import {
  Users,
  UserPlus,
  Shield,
  Trash2,
  Check,
  X,
  Mail,
  Crown,
  Key,
  Layers,
  Sparkles
} from 'lucide-react';

export const TeamView: React.FC = () => {
  const {
    teamMembers,
    currentUser,
    inviteMember,
    updateMemberRole,
    removeMember
  } = useApi();

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('developer');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail) return;
    inviteMember({ name: inviteName, email: inviteEmail, role: inviteRole });
    setIsInviteModalOpen(false);
    setInviteName('');
    setInviteEmail('');
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'owner':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'admin':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
      case 'developer':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'viewer':
        return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700';
    }
  };

  const canManage = currentUser.role === 'owner' || currentUser.role === 'admin';

  const permissionsMatrix = [
    { permission: 'Manage Projects & Gateways', owner: true, admin: true, developer: false, viewer: false },
    { permission: 'Create & Edit Endpoints', owner: true, admin: true, developer: true, viewer: false },
    { permission: 'Generate & Revoke API Keys', owner: true, admin: true, developer: false, viewer: false },
    { permission: 'Execute API Requests & Tests', owner: true, admin: true, developer: true, viewer: true },
    { permission: 'Configure Webhooks & Triggers', owner: true, admin: true, developer: true, viewer: false },
    { permission: 'Modify Security & Rate Limits', owner: true, admin: true, developer: false, viewer: false },
    { permission: 'Invite & Manage Team Members', owner: true, admin: false, developer: false, viewer: false }
  ];

  return (
    <div id="view-team" className="space-y-4 pb-8 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Team Collaboration & Role-Based Access Control
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
            Manage organization members, workspace access privileges, and RBAC security policies.
          </p>
        </div>

        {canManage && (
          <button
            id="btn-invite-member"
            onClick={() => setIsInviteModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm font-mono"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite Member</span>
          </button>
        )}
      </div>

      {/* Team Roster Table */}
      <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#0c0c0e] text-zinc-400 font-mono text-[10px]">
                <th className="py-2 px-3 font-medium">MEMBER</th>
                <th className="py-2 px-3 font-medium">ROLE</th>
                <th className="py-2 px-3 font-medium">JOINED</th>
                <th className="py-2 px-3 font-medium">STATUS</th>
                <th className="py-2 px-3 font-medium text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono">
              {teamMembers.map(member => (
                <tr key={member.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-800"
                      />
                      <div>
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1 text-[11px]">
                          <span>{member.name}</span>
                          {member.id === currentUser.id && (
                            <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-mono">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-zinc-500 text-[10px]">{member.email}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-2 px-3">
                    {canManage && member.id !== currentUser.id && member.role !== 'owner' ? (
                      <select
                        value={member.role}
                        onChange={e => updateMemberRole(member.id, e.target.value as UserRole)}
                        className="px-2 py-1 rounded bg-zinc-100 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold font-mono"
                      >
                        <option value="admin">Admin</option>
                        <option value="developer">Developer</option>
                        <option value="viewer">Viewer</option>
                      </select>
                    ) : (
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-semibold border ${getRoleBadge(member.role)}`}>
                        {member.role === 'owner' && <Crown className="w-3 h-3 text-amber-500" />}
                        <span className="capitalize">{member.role}</span>
                      </span>
                    )}
                  </td>

                  <td className="py-2 px-3 text-zinc-500 font-mono text-[10px]">
                    {member.joinedAt}
                  </td>

                  <td className="py-2 px-3">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Active</span>
                    </span>
                  </td>

                  <td className="py-2 px-3 text-right">
                    {canManage && member.id !== currentUser.id && member.role !== 'owner' && (
                      <button
                        onClick={() => removeMember(member.id)}
                        className="p-1 rounded text-zinc-400 hover:text-rose-500 transition"
                        title="Remove Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Permission Matrix Card */}
      <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden p-3.5 space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-emerald-500" />
          <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
            Role Permission Matrix (RBAC)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 font-mono text-[10px]">
                <th className="py-2 px-2.5 font-medium">CAPABILITY</th>
                <th className="py-2 px-2.5 font-medium text-center">OWNER</th>
                <th className="py-2 px-2.5 font-medium text-center">ADMIN</th>
                <th className="py-2 px-2.5 font-medium text-center">DEVELOPER</th>
                <th className="py-2 px-2.5 font-medium text-center">VIEWER</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-[11px]">
              {permissionsMatrix.map((item, idx) => (
                <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                  <td className="py-2 px-2.5 font-medium text-zinc-800 dark:text-zinc-200">
                    {item.permission}
                  </td>
                  <td className="py-2 px-2.5 text-center">
                    {item.owner ? <Check className="w-3.5 h-3.5 text-emerald-500 mx-auto" /> : <X className="w-3.5 h-3.5 text-zinc-600 mx-auto" />}
                  </td>
                  <td className="py-2 px-2.5 text-center">
                    {item.admin ? <Check className="w-3.5 h-3.5 text-emerald-500 mx-auto" /> : <X className="w-3.5 h-3.5 text-zinc-600 mx-auto" />}
                  </td>
                  <td className="py-2 px-2.5 text-center">
                    {item.developer ? <Check className="w-3.5 h-3.5 text-emerald-500 mx-auto" /> : <X className="w-3.5 h-3.5 text-zinc-600 mx-auto" />}
                  </td>
                  <td className="py-2 px-2.5 text-center">
                    {item.viewer ? <Check className="w-3.5 h-3.5 text-emerald-500 mx-auto" /> : <X className="w-3.5 h-3.5 text-zinc-600 mx-auto" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Member Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0c0c0e] border border-zinc-800 rounded-xl shadow-2xl p-4 space-y-3 animate-in fade-in zoom-in-95 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-zinc-100">
                  Invite Colleague to Workspace
                </h3>
                <p className="text-[10px] text-zinc-400">Send an invitation email with specified RBAC role.</p>
              </div>
              <button onClick={() => setIsInviteModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInvite} className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jordan Hayes"
                  value={inviteName}
                  onChange={e => setInviteName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="jordan@company.com"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Workspace Role
                </label>
                <select
                  value={inviteRole}
                  onChange={e => setInviteRole(e.target.value as UserRole)}
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200 font-mono"
                >
                  <option value="admin">Admin (Full project control)</option>
                  <option value="developer">Developer (Endpoints, tests & webhooks)</option>
                  <option value="viewer">Viewer (Read-only)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
