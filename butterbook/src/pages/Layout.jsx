
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Cake, CalendarDays, PlusCircle, DollarSign, Mail, Users } from "lucide-react";

export default function Layout({ children, currentPageName }) {
        const navItems = [
        { name: "Dashboard", icon: CalendarDays, label: "Orders" },
        { name: "NewOrder", icon: PlusCircle, label: "New Order" },
        { name: "PriceList", icon: DollarSign, label: "Pricing" },
        { name: "Flavors", icon: Cake, label: "Flavors" },
        { name: "ClientContacts", icon: Users, label: "Contacts" },
        { name: "MessageSettings", icon: Mail, label: "Messages" }];


        return (
          <div className="min-h-screen bg-stone-50" style={{ fontFamily: "'Futura PT', 'Futura', sans-serif" }}>
            <style>{`
              @import url('https://fonts.cdnfonts.com/css/futura-pt');
              * {
                font-family: 'Futura PT', 'Futura', sans-serif !important;
              }
            `}</style>
      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-b border-stone-100 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">
            {/* Logo */}
            <Link to={createPageUrl("Dashboard")} className="flex items-center gap-1.5">
              <div className="bg-teal-100 p-1.5 rounded-lg from-rose-400 to-rose-500">
                <Cake className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-base text-stone-800 hidden sm:inline">Sweet Orders</span>
            </Link>

            {/* Nav Items */}
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = currentPageName === item.name;
                return (
                  <Link
                    key={item.name}
                    to={createPageUrl(item.name)} className="bg-emerald-50 text-teal-400 px-2 py-1.5 rounded-lg flex items-center gap-1.5 transition-all duration-200 text-sm">






                    <item.icon className="w-4 h-4" />
                    <span className="hidden md:inline font-medium">{item.label}</span>
                  </Link>);

              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-12">
        {children}
      </main>
    </div>);

}
