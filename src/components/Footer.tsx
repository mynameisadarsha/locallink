import React from "react";
import { Link } from "react-router-dom";
import { Briefcase, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-natural-stone bg-white py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-16 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-natural-moss text-white shadow-lg shadow-natural-stone">
                 <Briefcase className="h-6 w-6" />
              </div>
              <span className="text-2xl font-serif text-natural-ink italic">LocalLink</span>
            </div>
            <p className="mt-6 text-sm text-natural-charcoal leading-relaxed">
              The premier community marketplace for local talent. Connecting neighbors with skills to those with needs.
            </p>
            <div className="mt-8 flex gap-6 text-natural-clay">
              <span className="h-6 w-6 hover:text-natural-moss transition-colors cursor-pointer">FB</span>
              <span className="h-6 w-6 hover:text-natural-moss transition-colors cursor-pointer">TW</span>
              <span className="h-6 w-6 hover:text-natural-moss transition-colors cursor-pointer">IG</span>
            </div>
          </div>
          
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-natural-ink">For Neighbors</h4>
            <ul className="mt-6 space-y-4 text-sm text-natural-charcoal font-medium">
              <li><Link to="/services" className="hover:text-natural-moss transition-colors">Find a Professional</Link></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Community Guidelines</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Transparent Pricing</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Trust & Safety</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-natural-ink">For Professionals</h4>
            <ul className="mt-6 space-y-4 text-sm text-natural-charcoal font-medium">
              <li><Link to="/join" className="hover:text-natural-moss transition-colors">Join as Provider</Link></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Professional Insurance</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Digital Workshop</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Regional Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-natural-ink">Community Care</h4>
            <ul className="mt-6 space-y-4 text-sm text-natural-charcoal font-medium">
              <li className="flex items-center gap-3 italic"><Mail className="h-4 w-4" /> care@locallink.com</li>
              <li className="flex items-center gap-3 italic"><Phone className="h-4 w-4" /> +1 (555) 242-LINK</li>
              <li className="flex items-center gap-3 italic"><MapPin className="h-4 w-4" /> 88 Moss Ave, Highlands</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-20 border-t border-natural-sand pt-10 flex flex-col md:flex-row justify-between items-center text-[10px] font-bold uppercase tracking-widest text-natural-clay">
          <p>© 2026 LOCALLINK SERVICES INC. ALL RIGHTS RESERVED.</p>
          <div className="mt-4 md:mt-0 flex gap-8">
            <span className="cursor-pointer hover:text-natural-moss">Privacy Policy</span>
            <span className="cursor-pointer hover:text-natural-moss">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
