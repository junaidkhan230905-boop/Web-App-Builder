import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { 
  useGetBookings, 
  useCreateBooking,
  useGetCategories,
  useGetNotifications,
  useMarkNotificationRead,
  useGetProfile,
  useUpdateProfile,
  getGetBookingsQueryKey,
  getGetNotificationsQueryKey,
  getGetProfileQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  Calendar, CheckCircle2, Clock, MapPin, Search, Plus, 
  Bell, User, Loader2, ArrowRight, XCircle
} from "lucide-react";

export function CustomerDashboard() {
  const { requireRole, user } = useAuth();
  const [activeTab, setActiveTab] = useState("bookings");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    requireRole("customer");
  }, []);

  // Data queries
  const { data: bookings, isLoading: bookingsLoading } = useGetBookings();
  const { data: categories } = useGetCategories();
  const { data: notifications } = useGetNotifications();
  const { data: profile } = useGetProfile();

  // Mutations
  const createBookingMut = useCreateBooking();
  const markReadMut = useMarkNotificationRead();
  const updateProfileMut = useUpdateProfile();

  // New Booking State
  const [newBooking, setNewBooking] = useState({
    categoryId: "",
    address: "",
    description: "",
    scheduledDate: "",
    scheduledTime: ""
  });

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBooking.scheduledDate || !newBooking.scheduledTime) return;
    
    // Combine date and time to ISO string
    const scheduledAt = new Date(`${newBooking.scheduledDate}T${newBooking.scheduledTime}`).toISOString();

    try {
      await createBookingMut.mutateAsync({
        data: {
          categoryId: parseInt(newBooking.categoryId),
          address: newBooking.address,
          description: newBooking.description,
          scheduledAt
        }
      });
      toast({ title: "Booking created successfully!" });
      setNewBooking({ categoryId: "", address: "", description: "", scheduledDate: "", scheduledTime: "" });
      setActiveTab("bookings");
      queryClient.invalidateQueries({ queryKey: getGetBookingsQueryKey() });
    } catch (error: any) {
      toast({ title: "Failed to create booking", description: error.error, variant: "destructive" });
    }
  };

  const handleMarkRead = async (id: number) => {
    await markReadMut.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey() });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'assigned': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'in_progress': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!user) return <Layout><div className="flex-1 flex justify-center items-center"><Loader2 className="animate-spin w-8 h-8 text-primary"/></div></Layout>;

  return (
    <Layout>
      <div className="bg-slate-50 min-h-screen pb-12">
        {/* Header */}
        <div className="bg-white border-b border-border py-8 px-4 sm:px-6 lg:px-8 shadow-sm">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">Welcome back, {user.name}</h1>
              <p className="text-muted-foreground mt-1">Manage your home service bookings and account.</p>
            </div>
            <button 
              onClick={() => setActiveTab("new-booking")}
              className="px-5 py-2.5 bg-primary text-primary-foreground font-medium rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 hover:shadow-primary/30 transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" /> Book Service
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          {/* Tabs */}
          <div className="flex overflow-x-auto space-x-2 pb-4 mb-4 scrollbar-hide">
            {[
              { id: 'bookings', label: 'My Bookings', icon: Calendar },
              { id: 'new-booking', label: 'Book a Service', icon: Plus },
              { id: 'notifications', label: `Notifications ${notifications?.filter(n=>!n.isRead)?.length ? `(${notifications.filter(n=>!n.isRead).length})` : ''}`, icon: Bell },
              { id: 'profile', label: 'Profile', icon: User },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm transition-all whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'bg-white shadow-sm border border-border text-primary' 
                    : 'text-muted-foreground hover:bg-black/5'
                }`}
              >
                <tab.icon className="w-4 h-4" /> {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="space-y-6">
            
            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
              <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
                <div className="p-6 border-b border-border flex justify-between items-center bg-slate-50/50">
                  <h2 className="text-lg font-semibold font-display">Recent Bookings</h2>
                </div>
                {bookingsLoading ? (
                  <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                ) : bookings?.length === 0 ? (
                  <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
                    <Calendar className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-lg">No bookings found</p>
                    <button onClick={() => setActiveTab('new-booking')} className="mt-4 text-primary font-medium hover:underline">Create your first booking</button>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {bookings?.map(booking => (
                      <Link key={booking.id} href={`/booking/${booking.id}`} className="block hover:bg-slate-50 transition-colors p-6">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                              <Calendar className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-foreground text-lg">{booking.categoryName} Service</h3>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {format(new Date(booking.scheduledAt), "PPp")}</span>
                                <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {booking.address}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full border uppercase tracking-wider ${getStatusColor(booking.status)}`}>
                              {booking.status.replace('_', ' ')}
                            </span>
                            <ArrowRight className="w-5 h-5 text-muted-foreground" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* New Booking Tab */}
            {activeTab === 'new-booking' && (
              <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-border p-6 sm:p-8">
                <h2 className="text-2xl font-display font-bold text-foreground mb-6">Book a Professional</h2>
                <form onSubmit={handleCreateBooking} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Service Category</label>
                    <select
                      required
                      value={newBooking.categoryId}
                      onChange={e => setNewBooking({...newBooking, categoryId: e.target.value})}
                      className="block w-full px-4 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                    >
                      <option value="" disabled>Select a category</option>
                      {categories?.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Service Address</label>
                    <input
                      required
                      type="text"
                      value={newBooking.address}
                      onChange={e => setNewBooking({...newBooking, address: e.target.value})}
                      className="block w-full px-4 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                      placeholder="123 Main St, City, Zip"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Date</label>
                      <input
                        required
                        type="date"
                        value={newBooking.scheduledDate}
                        onChange={e => setNewBooking({...newBooking, scheduledDate: e.target.value})}
                        className="block w-full px-4 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Time</label>
                      <input
                        required
                        type="time"
                        value={newBooking.scheduledTime}
                        onChange={e => setNewBooking({...newBooking, scheduledTime: e.target.value})}
                        className="block w-full px-4 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Description / Issue details</label>
                    <textarea
                      rows={4}
                      value={newBooking.description}
                      onChange={e => setNewBooking({...newBooking, description: e.target.value})}
                      className="block w-full px-4 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                      placeholder="Please describe the issue or what needs to be done..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={createBookingMut.isPending}
                    className="w-full py-4 bg-primary text-primary-foreground font-semibold rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 transition-all flex justify-center items-center gap-2"
                  >
                    {createBookingMut.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm Booking"}
                  </button>
                </form>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
                <div className="p-6 border-b border-border bg-slate-50/50">
                  <h2 className="text-lg font-semibold font-display">Notifications</h2>
                </div>
                <div className="divide-y divide-border">
                  {notifications?.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">No notifications yet.</div>
                  ) : (
                    notifications?.map(n => (
                      <div key={n.id} className={`p-4 sm:p-6 flex items-start gap-4 transition-colors ${n.isRead ? 'bg-white' : 'bg-primary/5'}`}>
                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${n.isRead ? 'bg-transparent' : 'bg-primary'}`} />
                        <div className="flex-1">
                          <p className={`text-sm ${n.isRead ? 'text-muted-foreground' : 'text-foreground font-medium'}`}>{n.message}</p>
                          <p className="text-xs text-muted-foreground mt-2">{format(new Date(n.createdAt), "PPp")}</p>
                        </div>
                        {!n.isRead && (
                          <button 
                            onClick={() => handleMarkRead(n.id)}
                            className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && profile && (
              <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-border p-6 sm:p-8">
                <h2 className="text-2xl font-display font-bold text-foreground mb-6">Profile Settings</h2>
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    await updateProfileMut.mutateAsync({
                      data: {
                        name: formData.get('name') as string,
                        phone: formData.get('phone') as string
                      }
                    });
                    toast({ title: "Profile updated" });
                    queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
                  }}
                  className="space-y-6"
                >
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Name</label>
                    <input name="name" defaultValue={profile.name} required className="block w-full px-4 py-3 border border-border rounded-xl focus:border-primary focus:ring-1 focus:ring-primary bg-background" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email (Read only)</label>
                    <input value={profile.email} disabled className="block w-full px-4 py-3 border border-border rounded-xl bg-slate-50 text-muted-foreground" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
                    <input name="phone" defaultValue={profile.phone || ''} className="block w-full px-4 py-3 border border-border rounded-xl focus:border-primary focus:ring-1 focus:ring-primary bg-background" />
                  </div>
                  <button type="submit" disabled={updateProfileMut.isPending} className="py-3 px-6 bg-foreground text-background rounded-xl font-medium hover:bg-foreground/90 transition-colors flex items-center gap-2">
                    {updateProfileMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
                  </button>
                </form>
              </div>
            )}

          </div>
        </div>
      </div>
    </Layout>
  );
}
