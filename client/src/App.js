import React from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import AppNavbar from "./components/Navbar";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Messages from "./pages/Messages";
import UpdateProfile from "./pages/updateProfile";
import Followers from "./components/Followers";
import Following from "./components/Following";
import All from "./pages/All";
import UserProfile from "./pages/userProfile";
import Notifications from "./components/Notification";

import './App.css';


function App() {
  return (
    <Router>
      <div className="App">
        <AppNavbar />
        <Toaster position="top-right" reverseOrder={false} />
        <div className="container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/home" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/update-profile" element={<UpdateProfile />} />
            <Route path="/followers" element={<Followers />} />
            <Route path="/following" element={<Following />} />
            <Route path="/all-users" element={<All />} />
            <Route path="/user/:id" element={<UserProfile />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/notifications" element={<Notifications />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

  export default App;