import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { 
  useGetAdminStats,
  useGetAdminUsers,
  useGetProfessionals,
  useGetBookings,
  useGetCategories,
  useDeleteUser,
  useApproveProfessional,
  useDeleteCategory,
  useCreateCategory,
  getGetAdminUsersQueryKey,
  getGetProfessionalsQueryKey,
  getGetCategoriesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, Briefcase, Calendar, Grid, Loader2, Trash2, CheckCircle, XCircle, Plus, LayoutDashboard
} from "lucide-react";

export function AdminDashboard() {
  const { requireRole, user } = useAuth();
  const [activeTab, setActiveTab] = useState("stats");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    requireRole("admin");
  }, []);

  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: users } = useGetAdminUsers();
  const { data: professionals } = useGetProfessionals();
  const { data: categories } = useGetCategories();
  const { data: bookings } = useGetBookings();

  const deleteUserMut = useDeleteUser();
  const approveProMut = useApproveProfessional();
  const deleteCatMut = useDeleteCategory();
  const createCatMut = useCreateCategory();

  const [newCatName, setNewCatName] = useState("");

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;
    try {
      await createCatMut.mutateAsync({ data: { name: newCatName } });
      setNewCatName("");
      toast({ title: "Category created" });
      queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
    } catch (e: any) {
      toast({ title: "Failed", description: e.error, variant: "destructive" });
    }
  };

  const handleApprovePro = async (id: number, approved: boolean) => {
    try {
      await approveProMut.mutateAsync({ id, data: { approved } });
      toast({ title: approved ? "Approved!" : "Rejected" });
      queryClient.invalidateQueries({ queryKey: getGetProfessionalsQueryKey() });
    } catch (e: any) {
      toast({ title: "Failed", description: e.error, variant: "destructive" });
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!confirm("Delete this user?")) return;
    try {
      await deleteUserMut.mutateAsync({ id });
      toast({ title: "User deleted" });
      queryClient.invalidateQueries({ queryKey: getGetAdminUsersQueryKey() });
    } catch (e: any) {
      toast({ title: "Failed", description: e.error, variant: "destructive" });
    }
  };

  if (!user) return <Layout><div className="flex-1 flex justify-center items-center"><Loader2 className="animate-spin w-8 h-8 text-primary"/></div></Layout>;

  return (
    <Layout>
      <div className="flex h-[calc(100vh-4rem)] bg-slate-50 overflow-hidden">
        
        {/* Sidebar */}
        <div className="w-64 bg-slate-900 text-slate-300 flex flex-col hidden md:flex shrink-0">
          <div className="p-6">
            <h2 className="text-xl font-display font-bold text-white uppercase tracking-wider">Admin Panel</h2>
          </div>
          <nav className="flex-1 px-4 space-y-2">
            {[
              { id: 'stats', icon: LayoutDashboard, label: 'Overview' },
              { id: 'users', icon: Users, label: 'Users' },
              { id: 'pros', icon: Briefcase, label: 'Professionals' },
              { id: 'bookings', icon: Calendar, label: 'All Bookings' },
              { id: 'categories', icon: Grid, label: 'Categories' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === tab.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'hover:bg-white/10 hover:text-white'}`}
              >
                <tab.icon className="w-5 h-5" /> {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Mobile Tab bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 flex justify-around p-2 z-50">
           {['stats', 'users', 'pros', 'bookings', 'categories'].map(id => (
             <button key={id} onClick={() => setActiveTab(id)} className={`p-3 rounded-lg ${activeTab === id ? 'bg-primary text-white' : 'text-slate-400'}`}>
               {id === 'stats' && <LayoutDashboard />}
               {id === 'users' && <Users />}
               {id === 'pros' && <Briefcase />}
               {id === 'bookings' && <Calendar />}
               {id === 'categories' && <Grid />}
             </button>
           ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 pb-24 md:pb-8">
          
          {/* Stats Tab */}
          {activeTab === 'stats' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <h2 className="text-2xl font-bold font-display text-foreground">System Overview</h2>
              {statsLoading ? <Loader2 className="animate-spin text-primary w-8 h-8" /> : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center"><Users className="w-7 h-7" /></div>
                    <div><p className="text-sm text-muted-foreground font-medium">Total Users</p><p className="text-3xl font-bold font-display">{stats?.totalUsers}</p></div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex items-center gap-4">
                    <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center"><Briefcase className="w-7 h-7" /></div>
                    <div><p className="text-sm text-muted-foreground font-medium">Professionals</p><p className="text-3xl font-bold font-display">{stats?.totalProfessionals}</p></div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex items-center gap-4">
                    <div className="w-14 h-14 bg-green-100 text-green-600 rounded-xl flex items-center justify-center"><Calendar className="w-7 h-7" /></div>
                    <div><p className="text-sm text-muted-foreground font-medium">Total Bookings</p><p className="text-3xl font-bold font-display">{stats?.totalBookings}</p></div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex flex-col justify-between">
                    <p className="text-sm text-muted-foreground font-medium">Pending Approvals</p>
                    <p className="text-4xl font-bold font-display text-orange-500 mt-2">{stats?.pendingApprovals}</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex flex-col justify-between">
                    <p className="text-sm text-muted-foreground font-medium">Completed Jobs</p>
                    <p className="text-4xl font-bold font-display text-green-500 mt-2">{stats?.completedBookings}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pros Tab */}
          {activeTab === 'pros' && (
            <div className="max-w-6xl mx-auto">
              <h2 className="text-2xl font-bold font-display text-foreground mb-6">Manage Professionals</h2>
              <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-border text-muted-foreground">
                      <tr>
                        <th className="p-4 font-medium">Name</th>
                        <th className="p-4 font-medium">Email</th>
                        <th className="p-4 font-medium">Category</th>
                        <th className="p-4 font-medium">Status</th>
                        <th className="p-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {professionals?.map(pro => (
                        <tr key={pro.id} className="hover:bg-slate-50">
                          <td className="p-4 font-medium text-foreground">{pro.name}</td>
                          <td className="p-4 text-muted-foreground">{pro.email}</td>
                          <td className="p-4 text-foreground">{pro.categoryName}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${pro.isApproved ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                              {pro.isApproved ? 'Approved' : 'Pending'}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2">
                            {!pro.isApproved ? (
                              <button onClick={() => handleApprovePro(pro.id, true)} className="p-2 text-green-600 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"><CheckCircle className="w-4 h-4"/></button>
                            ) : (
                              <button onClick={() => handleApprovePro(pro.id, false)} className="p-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"><XCircle className="w-4 h-4"/></button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Categories Tab */}
          {activeTab === 'categories' && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div>
                <h2 className="text-2xl font-bold font-display text-foreground mb-6">Service Categories</h2>
                <form onSubmit={handleCreateCategory} className="flex gap-4 mb-8">
                  <input 
                    type="text" value={newCatName} onChange={e => setNewCatName(e.target.value)}
                    placeholder="New category name..." 
                    className="flex-1 px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                  <button type="submit" disabled={createCatMut.isPending} className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2">
                    {createCatMut.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Plus className="w-5 h-5"/> Add</>}
                  </button>
                </form>

                <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-[1px] bg-border">
                  {categories?.map(cat => (
                    <div key={cat.id} className="bg-white p-6 flex justify-between items-center group">
                      <span className="font-medium">{cat.name}</span>
                      <button 
                        onClick={() => {
                           if(confirm("Delete category?")) deleteCatMut.mutate({ id: cat.id }, { onSuccess: () => queryClient.invalidateQueries({queryKey: getGetCategoriesQueryKey()})})
                        }}
                        className="text-muted-foreground hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Users Tab (Basic listing) */}
          {activeTab === 'users' && (
            <div className="max-w-6xl mx-auto">
               <h2 className="text-2xl font-bold font-display text-foreground mb-6">All Users</h2>
               <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
                <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-border text-muted-foreground">
                      <tr>
                        <th className="p-4 font-medium">ID</th>
                        <th className="p-4 font-medium">Name</th>
                        <th className="p-4 font-medium">Email</th>
                        <th className="p-4 font-medium">Role</th>
                        <th className="p-4 font-medium text-right">Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {users?.filter(u => u.role !== 'admin').map(u => (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="p-4 text-muted-foreground">#{u.id}</td>
                          <td className="p-4 font-medium">{u.name}</td>
                          <td className="p-4">{u.email}</td>
                          <td className="p-4"><span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs uppercase">{u.role}</span></td>
                          <td className="p-4 text-right">
                             <button onClick={() => handleDeleteUser(u.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4"/></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          )}
          
          {/* Bookings Overview (Read Only List) */}
          {activeTab === 'bookings' && (
             <div className="max-w-6xl mx-auto">
                <h2 className="text-2xl font-bold font-display text-foreground mb-6">All Bookings</h2>
                <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
                 <table className="w-full text-left text-sm whitespace-nowrap">
                     <thead className="bg-slate-50 border-b border-border text-muted-foreground">
                       <tr>
                         <th className="p-4 font-medium">ID</th>
                         <th className="p-4 font-medium">Customer</th>
                         <th className="p-4 font-medium">Pro</th>
                         <th className="p-4 font-medium">Date</th>
                         <th className="p-4 font-medium">Status</th>
                         <th className="p-4 font-medium text-right">View</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-border">
                       {bookings?.map(b => (
                         <tr key={b.id} className="hover:bg-slate-50">
                           <td className="p-4 text-muted-foreground">{b.bookingId}</td>
                           <td className="p-4 font-medium">{b.customerName}</td>
                           <td className="p-4">{b.professionalName || <span className="text-muted-foreground italic">Unassigned</span>}</td>
                           <td className="p-4">{format(new Date(b.scheduledAt), "MMM d")}</td>
                           <td className="p-4"><span className="px-2 py-1 bg-slate-100 text-slate-800 rounded text-xs uppercase font-semibold">{b.status}</span></td>
                           <td className="p-4 text-right">
                              <Link href={`/booking/${b.id}`} className="text-primary hover:underline">Details</Link>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                </div>
             </div>
          )}

        </div>
      </div>
    </Layout>
  );
}
