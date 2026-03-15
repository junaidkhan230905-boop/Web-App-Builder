import { useRoute } from "wouter";
import { Layout } from "@/components/Layout";
import { useGetBooking } from "@workspace/api-client-react";
import { format } from "date-fns";
import { 
  Calendar, MapPin, Clock, FileText, CheckCircle2, User, Phone, Mail, Loader2
} from "lucide-react";

export function BookingDetail() {
  const [, params] = useRoute("/booking/:id");
  const bookingId = params?.id ? parseInt(params.id) : 0;
  
  const { data: booking, isLoading, isError } = useGetBooking(bookingId);

  if (isLoading) return <Layout><div className="flex-1 flex justify-center items-center"><Loader2 className="animate-spin w-8 h-8 text-primary"/></div></Layout>;
  if (isError || !booking) return <Layout><div className="flex-1 flex justify-center items-center">Booking not found</div></Layout>;

  return (
    <Layout>
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Header Card */}
          <div className="bg-white rounded-3xl shadow-lg shadow-black/5 border border-border/50 p-6 md:p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent"></div>
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-mono text-muted-foreground uppercase tracking-widest">{booking.bookingId}</span>
                  <span className="px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-xs font-bold uppercase tracking-wider">{booking.status.replace('_', ' ')}</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">{booking.categoryName} Service</h1>
                <p className="text-muted-foreground mt-2 text-lg">Requested on {format(new Date(booking.createdAt), "PPP")}</p>
              </div>
              <div className="bg-primary/5 p-4 rounded-2xl flex items-center gap-4 min-w-[200px]">
                <Calendar className="w-8 h-8 text-primary shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-foreground">Scheduled For</p>
                  <p className="text-primary font-bold">{format(new Date(booking.scheduledAt), "MMM d, yyyy")}</p>
                  <p className="text-sm text-muted-foreground">{format(new Date(booking.scheduledAt), "p")}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-8">
              
              {/* Details */}
              <div className="bg-white rounded-3xl shadow-sm border border-border p-6 md:p-8">
                 <h3 className="text-xl font-bold font-display mb-6 flex items-center gap-2"><FileText className="w-5 h-5 text-primary" /> Service Details</h3>
                 <div className="space-y-6">
                   <div>
                     <p className="text-sm text-muted-foreground mb-1">Service Address</p>
                     <p className="flex items-start gap-2 text-foreground font-medium">
                       <MapPin className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                       {booking.address}
                     </p>
                   </div>
                   <div>
                     <p className="text-sm text-muted-foreground mb-2">Issue Description</p>
                     <div className="bg-slate-50 p-4 rounded-xl text-foreground whitespace-pre-wrap">
                       {booking.description || "No specific details provided."}
                     </div>
                   </div>
                 </div>
              </div>

              {/* Timeline */}
              <div className="bg-white rounded-3xl shadow-sm border border-border p-6 md:p-8">
                <h3 className="text-xl font-bold font-display mb-6 flex items-center gap-2"><Clock className="w-5 h-5 text-primary" /> Status History</h3>
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  {booking.statusHistory.map((history, i) => (
                    <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-primary text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-slate-50 p-4 rounded-2xl border border-border/50 shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-foreground capitalize text-sm">{history.status.replace('_', ' ')}</span>
                          <span className="text-xs text-muted-foreground">{format(new Date(history.createdAt), "MMM d, p")}</span>
                        </div>
                        {history.note && <p className="text-sm text-muted-foreground mt-2">{history.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl shadow-sm border border-border p-6">
                <h3 className="text-lg font-bold font-display mb-4">Customer Info</h3>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-slate-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{booking.customerName}</p>
                    <p className="text-sm text-muted-foreground">Customer</p>
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                   {booking.customerEmail && <p className="flex items-center gap-3 text-muted-foreground"><Mail className="w-4 h-4"/> {booking.customerEmail}</p>}
                   {booking.customerPhone && <p className="flex items-center gap-3 text-muted-foreground"><Phone className="w-4 h-4"/> {booking.customerPhone}</p>}
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-sm border border-border p-6">
                <h3 className="text-lg font-bold font-display mb-4">Professional Info</h3>
                {booking.professionalId ? (
                  <>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <Briefcase className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{booking.professionalName}</p>
                        <p className="text-sm text-primary">{booking.categoryName} Expert</p>
                      </div>
                    </div>
                    <div className="space-y-3 text-sm">
                       {booking.professionalEmail && <p className="flex items-center gap-3 text-muted-foreground"><Mail className="w-4 h-4"/> {booking.professionalEmail}</p>}
                       {booking.professionalPhone && <p className="flex items-center gap-3 text-muted-foreground"><Phone className="w-4 h-4"/> {booking.professionalPhone}</p>}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Search className="w-5 h-5 text-slate-400" />
                    </div>
                    <p className="text-sm text-muted-foreground">Looking for an available professional.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
