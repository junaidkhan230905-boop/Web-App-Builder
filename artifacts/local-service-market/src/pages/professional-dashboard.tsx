import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { 
  useGetBookings, 
  useUpdateBookingStatus,
  useGetProfile,
  getGetBookingsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  Briefcase, CheckCircle, Clock, MapPin, Search, User, Loader2, PlayCircle, CheckSquare
} from "lucide-react";

export function ProfessionalDashboard() {
  const { requireRole, user } = useAuth();
  const [activeTab, setActiveTab] = useState("available");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    requireRole("professional");
  }, []);

  const { data: profile } = useGetProfile();
  
  // Available jobs are pending jobs in their category
  const { data: availableJobs, isLoading: availableLoading } = useGetBookings({ status: 'pending' });
  
  // My jobs are ones assigned to them
  const { data: myJobs, isLoading: myJobsLoading } = useGetBookings(); // Ideally backend filters by professionalId

  const updateStatusMut = useUpdateBookingStatus();

  const handleStatusUpdate = async (id: number, status: 'accepted' | 'rejected' | 'in_progress' | 'completed') => {
    try {
      await updateStatusMut.mutateAsync({
        id,
        data: { status }
      });
      toast({ title: `Booking marked as ${status.replace('_', ' ')}` });
      queryClient.invalidateQueries({ queryKey: getGetBookingsQueryKey() });
      if (status === 'accepted') setActiveTab('my-jobs');
    } catch (error: any) {
      toast({ title: "Update failed", description: error.error, variant: "destructive" });
    }
  };

  const myActiveJobs = myJobs?.filter(j => j.professionalId === user?.id && ['accepted', 'in_progress'].includes(j.status));
  const myPastJobs = myJobs?.filter(j => j.professionalId === user?.id && ['completed', 'cancelled'].includes(j.status));

  if (!user) return <Layout><div className="flex-1 flex justify-center items-center"><Loader2 className="animate-spin w-8 h-8 text-primary"/></div></Layout>;

  return (
    <Layout>
      <div className="bg-slate-50 min-h-screen pb-12">
        {/* Header */}
        <div className="bg-primary text-primary-foreground py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold font-display border-2 border-white/40">
              {user.name.charAt(0)}
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-display font-bold">Pro Dashboard</h1>
              <p className="text-primary-foreground/80 mt-1">{profile?.categoryName} Professional • {profile?.isApproved ? 'Verified & Active' : 'Pending Approval'}</p>
            </div>
            {!profile?.isApproved && (
              <div className="md:ml-auto bg-orange-500/20 border border-orange-400 text-orange-50 px-4 py-3 rounded-xl max-w-sm">
                <p className="text-sm font-medium">Your account is pending admin approval. You cannot accept jobs yet.</p>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="bg-white rounded-2xl shadow-xl shadow-black/5 p-2 flex overflow-x-auto space-x-1 sm:space-x-2 border border-border">
            <button onClick={() => setActiveTab('available')} className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-colors ${activeTab === 'available' ? 'bg-slate-100 text-foreground' : 'text-muted-foreground hover:bg-slate-50'}`}>Available Jobs</button>
            <button onClick={() => setActiveTab('my-jobs')} className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-colors ${activeTab === 'my-jobs' ? 'bg-slate-100 text-foreground' : 'text-muted-foreground hover:bg-slate-50'}`}>Active Jobs</button>
            <button onClick={() => setActiveTab('history')} className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-colors ${activeTab === 'history' ? 'bg-slate-100 text-foreground' : 'text-muted-foreground hover:bg-slate-50'}`}>History</button>
          </div>

          <div className="mt-8 space-y-6">
            
            {/* Available Jobs */}
            {activeTab === 'available' && (
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Search className="w-5 h-5 text-primary" /> Open Requests in {profile?.categoryName}</h2>
                {availableLoading ? <Loader2 className="animate-spin mx-auto m-12 text-primary" /> : 
                 availableJobs?.filter(j => j.categoryId === profile?.categoryId).length === 0 ? (
                  <div className="bg-white rounded-2xl p-12 text-center text-muted-foreground border border-border">No new jobs available right now.</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {availableJobs?.filter(j => j.categoryId === profile?.categoryId).map(job => (
                      <div key={job.id} className="bg-white p-6 rounded-2xl shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="font-bold text-lg">{job.customerName}'s Request</h3>
                          <span className="text-xs font-semibold px-2 py-1 rounded bg-yellow-100 text-yellow-800 uppercase tracking-wide">New</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{job.description || "No description provided."}</p>
                        <div className="space-y-2 text-sm text-foreground mb-6">
                          <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-muted-foreground" /> {format(new Date(job.scheduledAt), "PPPP 'at' p")}</p>
                          <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" /> {job.address}</p>
                        </div>
                        <div className="mt-auto grid grid-cols-2 gap-3">
                          <button 
                            disabled={!profile?.isApproved || updateStatusMut.isPending}
                            onClick={() => handleStatusUpdate(job.id, 'rejected')}
                            className="py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl font-medium transition-colors disabled:opacity-50"
                          >
                            Pass
                          </button>
                          <button 
                            disabled={!profile?.isApproved || updateStatusMut.isPending}
                            onClick={() => handleStatusUpdate(job.id, 'accepted')}
                            className="py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-medium shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none"
                          >
                            Accept Job
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* My Active Jobs */}
            {activeTab === 'my-jobs' && (
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Briefcase className="w-5 h-5 text-primary" /> Your Active Assignments</h2>
                {myJobsLoading ? <Loader2 className="animate-spin mx-auto m-12 text-primary" /> : 
                 myActiveJobs?.length === 0 ? (
                  <div className="bg-white rounded-2xl p-12 text-center text-muted-foreground border border-border">You have no active jobs. Check the available tab.</div>
                ) : (
                  <div className="space-y-4">
                    {myActiveJobs?.map(job => (
                      <div key={job.id} className="bg-white p-6 rounded-2xl shadow-sm border border-border flex flex-col md:flex-row gap-6 items-start md:items-center justify-between border-l-4 border-l-primary">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold text-lg">{job.customerName}</h3>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wide ${job.status === 'in_progress' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}>
                              {job.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground mb-2">
                            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {format(new Date(job.scheduledAt), "PPp")}</span>
                            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {job.address}</span>
                          </div>
                          <p className="text-sm text-foreground">{job.description}</p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
                          <Link href={`/booking/${job.id}`} className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl text-center transition-colors">Details</Link>
                          {job.status === 'accepted' && (
                            <button 
                              onClick={() => handleStatusUpdate(job.id, 'in_progress')}
                              disabled={updateStatusMut.isPending}
                              className="py-2 px-4 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors"
                            >
                              <PlayCircle className="w-4 h-4" /> Start Work
                            </button>
                          )}
                          {job.status === 'in_progress' && (
                            <button 
                              onClick={() => handleStatusUpdate(job.id, 'completed')}
                              disabled={updateStatusMut.isPending}
                              className="py-2 px-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-green-600/20 hover:-translate-y-0.5"
                            >
                              <CheckSquare className="w-4 h-4" /> Complete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

             {/* History */}
             {activeTab === 'history' && (
               <div>
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-600" /> Completed & Cancelled</h2>
                  {myPastJobs?.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center text-muted-foreground border border-border">No past jobs.</div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-border overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-border text-muted-foreground">
                          <tr>
                            <th className="p-4 font-medium">Customer</th>
                            <th className="p-4 font-medium">Date</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {myPastJobs?.map(job => (
                            <tr key={job.id} className="hover:bg-slate-50">
                              <td className="p-4 font-medium text-foreground">{job.customerName}</td>
                              <td className="p-4 text-muted-foreground">{format(new Date(job.scheduledAt), "MMM d, yyyy")}</td>
                              <td className="p-4">
                                <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${job.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                  {job.status.toUpperCase()}
                                </span>
                              </td>
                              <td className="p-4">
                                <Link href={`/booking/${job.id}`} className="text-primary hover:underline font-medium">View</Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
               </div>
             )}

          </div>
        </div>
      </div>
    </Layout>
  );
}
