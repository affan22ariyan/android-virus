import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sun, Moon, LogOut } from "lucide-react";

export default function UserSettings({ user, onClose }) {
  const [darkMode, setDarkMode] = useState(localStorage.getItem("darkMode") === "true" || false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("darkMode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("darkMode", "false");
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-white">User Settings</h3>
        <Button variant="ghost" size="sm" onClick={onClose} className="text-casino-blue hover:text-casino-gold">
          Close
        </Button>
      </div>

      <div className="space-y-4">
        <Card className="bg-casino-navy border border-casino-blue/30">
          <CardHeader>
            <CardTitle className="text-white">Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-400">Username:</span>
              <span className="text-white">{user?.username || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Email:</span>
              <span className="text-white">{user?.email || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Role:</span>
              <span className="text-white capitalize">{user?.role || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Joined:</span>
              <span className="text-white">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-casino-navy border border-casino-blue/30">
          <CardHeader>
            <CardTitle className="text-white">Preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {darkMode ? (
                  <Moon className="h-5 w-5 text-casino-gold" />
                ) : (
                  <Sun className="h-5 w-5 text-casino-gold" />
                )}
                <span className="text-white">{darkMode ? "Dark Mode" : "Light Mode"}</span>
              </div>
              <Button
                variant="outline"
                className="border-casino-blue/30 text-casino-blue hover:text-casino-gold"
                onClick={toggleDarkMode}
              >
                {darkMode ? "Switch to Light" : "Switch to Dark"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Button
          variant="destructive"
          className="w-full"
          onClick={() => {
            localStorage.removeItem("token");
            window.location.reload();
          }}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}