import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, UserCheck, AlertTriangle, Trash2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "../../lib/queryClient";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter
} from "@/components/ui/alert-dialog";

export default function UserManagement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  const { data: users = [], isLoading, error } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/users", {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId) => {
      const res = await apiRequest("DELETE", `/api/admin/users/${userId}`, {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminUsers"]);
      toast.success("User deleted successfully");
      setDeleteDialogOpen(false);
    },
    onError: (error) => {
      toast.error("Failed to delete user: " + error.message);
    },
  });

  const handleDeleteUser = (userId) => {
    setSelectedUserId(userId);
    setDeleteDialogOpen(true);
  };

  if (isLoading) {
    return <div className="p-4 text-gray-400">Loading users...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-400">Error: {error.message}</div>;
  }

  if (!users.length) {
    return <div className="p-4 text-gray-400">No users found.</div>;
  }

  return (
    <div className="space-y-4">
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-casino-navy border border-casino-blue/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete this user? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-casino-blue/30 text-white hover:text-white">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-500 hover:bg-red-600"
              onClick={() => deleteUserMutation.mutate(selectedUserId)}
              disabled={deleteUserMutation.isLoading}
            >
              {deleteUserMutation.isLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-white">User Management</h3>
        <Button variant="outline" className="text-casino-blue hover:text-casino-gold border-casino-blue/30">
          <Users className="mr-2 h-4 w-4" />
          Export Users
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-full">
          <TableHeader>
            <TableRow className="border-casino-blue/20">
              <TableHead className="text-gray-300">ID</TableHead>
              <TableHead className="text-gray-300">Username</TableHead>
              <TableHead className="text-gray-300">Email</TableHead>
              <TableHead className="text-gray-300">Balance</TableHead>
              <TableHead className="text-gray-300">VIP Status</TableHead>
              <TableHead className="text-gray-300">Joined</TableHead>
              <TableHead className="text-gray-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} className="border-casino-blue/20">
                <TableCell className="text-white">{user.id}</TableCell>
                <TableCell className="font-medium text-white">{user.username}</TableCell>
                <TableCell className="text-gray-400">{user.email}</TableCell>
                <TableCell className="text-white">${user.balance}</TableCell>
                <TableCell>
                  <Badge
                    variant={user.vipStatus === "none" ? "secondary" : "default"}
                    className={user.vipStatus === "none" ? "bg-white" : "bg-white"}
                  >
                    {user.vipStatus}
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-400">
                  {new Date(user.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-casino-blue hover:text-casino-gold border-casino-blue/30"
                    >
                      <UserCheck className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-casino-blue hover:text-casino-gold border-casino-blue/30"
                    >
                      <AlertTriangle className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-500 hover:text-red-600 border-red-500/30"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}