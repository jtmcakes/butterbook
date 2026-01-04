import Layout from "./Layout.jsx";

import ClientContacts from "./ClientContacts";

import Dashboard from "./Dashboard";

import Flavors from "./Flavors";

import MessageSettings from "./MessageSettings";

import NewOrder from "./NewOrder";

import OrderDetails from "./OrderDetails";

import PriceList from "./PriceList";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    ClientContacts: ClientContacts,
    
    Dashboard: Dashboard,
    
    Flavors: Flavors,
    
    MessageSettings: MessageSettings,
    
    NewOrder: NewOrder,
    
    OrderDetails: OrderDetails,
    
    PriceList: PriceList,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<ClientContacts />} />
                
                
                <Route path="/ClientContacts" element={<ClientContacts />} />
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Flavors" element={<Flavors />} />
                
                <Route path="/MessageSettings" element={<MessageSettings />} />
                
                <Route path="/NewOrder" element={<NewOrder />} />
                
                <Route path="/OrderDetails" element={<OrderDetails />} />
                
                <Route path="/PriceList" element={<PriceList />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}