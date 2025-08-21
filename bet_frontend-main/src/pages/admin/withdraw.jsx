import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DollarSign } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "../../lib/queryClient";
import { toast } from "sonner";

export default function WithdrawalManagement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: withdrawals = [], isLoading, error } = useQuery({
    queryKey: ["adminWithdrawals"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/withdrawals", {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  const updateWithdrawalStatus = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await apiRequest("POST", `/api/admin/withdrawals/${id}`, { status }, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminWithdrawals"]);
      toast.success("Withdrawal status updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update withdrawal: " + error.message);
    },
  });

  const getConsistentId = (item) => {
    return item?._id ?? item?.id ?? null;
  };

  if (isLoading) {
    return <div className="p-4 text-gray-400">Loading withdrawals...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-400">Error: {error.message}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-white">Withdrawal Requests</h3>
        <Button variant="outline" className="text-casino-blue hover:text-casino-gold border-casino-blue/30">
          <DollarSign className="mr-2 h-4 w-4" />
          Export Withdrawals
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-full">
          <TableHeader>
            <TableRow className="border-casino-blue/20">
              <TableHead className="text-gray-300">ID</TableHead>
              <TableHead className="text-gray-300">User</TableHead>
              <TableHead className="text-gray-300">Amount</TableHead>
              <TableHead className="text-gray-300">Method</TableHead>
              <TableHead className="text-gray-300">Status</TableHead>
              <TableHead className="text-gray-300">Date</TableHead>
              <TableHead className="text-gray-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {withdrawals.length > 0 ? (
              withdrawals.map((withdrawal) => {
                const withdrawalId = getConsistentId(withdrawal);
                const userId = getConsistentId(withdrawal.user);

                return (
                  <TableRow key={withdrawalId} className="border-casino-blue/20">
                    <TableCell className="text-white">{withdrawalId}</TableCell>
                    <TableCell className="text-white">{withdrawal.username || `User${userId}`}</TableCell>
                    <TableCell className="text-casino-gold">${withdrawal.amount?.toFixed(2)}</TableCell>
                    <TableCell className="text-gray-400 capitalize">{withdrawal.method}</TableCell>
                    <TableCell>
                      <Badge
                        variant={withdrawal.status === "pending" ? "secondary" : "default"}
                        className={
                          withdrawal.status === "pending"
                            ? "bg-yellow-500"
                            : withdrawal.status === "completed"
                            ? "bg-casino-green"
                            : "bg-red-500"
                        }
                      >
                        {withdrawal.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-400">
                      {new Date(withdrawal.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {withdrawal.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              className="bg-casino-green hover:bg-casino-green/80"
                              onClick={() =>
                                updateWithdrawalStatus.mutate({
                                  id: withdrawalId,
                                  status: "completed",
                                })
                              }
                              disabled={updateWithdrawalStatus.isLoading}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                updateWithdrawalStatus.mutate({
                                  id: withdrawalId,
                                  status: "cancelled",
                                })
                              }
                              disabled={updateWithdrawalStatus.isLoading}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                  No withdrawal requests available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}