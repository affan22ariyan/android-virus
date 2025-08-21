import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { DollarSign, ArrowUpDown } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "../../lib/queryClient";

export default function TransactionManagement() {
  const { user } = useAuth();
  const [sortConfig, setSortConfig] = useState({ key: "createdAt", direction: "desc" });

  const { data: transactions = [], isLoading, error } = useQuery({
    queryKey: ["adminTransactions"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/transactions", {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  const sortedTransactions = [...transactions].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? 1 : -1;
  }
    return 0;
  });

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  if (isLoading) {
    return <div className="p-4 text-gray-400">Loading transactions...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-400">Error: {error.message}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-white">Transaction Management</h3>
        <Button variant="outline" className="text-casino-blue hover:text-casino-gold border-casino-blue/30">
          <DollarSign className="mr-2 h-4 w-4" />
          Export Transactions
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-full">
          <TableHeader>
            <TableRow className="border-casino-blue/20">
              <TableHead className="text-gray-300">ID</TableHead>
              <TableHead
                className="text-gray-300 cursor-pointer hover:text-white"
                onClick={() => requestSort("type")}
              >
                <div className="flex items-center">
                  Type
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </div>
              </TableHead>
              <TableHead className="text-gray-300">User</TableHead>
              <TableHead
                className="text-gray-300 cursor-pointer hover:text-white"
                onClick={() => requestSort("amount")}
              >
                <div className="flex items-center">
                  Amount
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </div>
              </TableHead>
              <TableHead
                className="text-gray-300 cursor-pointer hover:text-white"
                onClick={() => requestSort("status")}
              >
                <div className="flex items-center">
                  Status
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </div>
              </TableHead>
              <TableHead
                className="text-gray-300 cursor-pointer hover:text-white"
                onClick={() => requestSort("createdAt")}
              >
                <div className="flex items-center">
                  Date
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTransactions.length > 0 ? (
              sortedTransactions.map((transaction) => (
                <TableRow key={transaction?._id} className="border-casino-blue/20">
                  <TableCell className="text-white">{transaction._id}</TableCell>
                  <TableCell className="capitalize">
                    <Badge
                      variant={transaction.type === "deposit" ? "default" : "secondary"}
                      className={transaction.type === "deposit" ? "bg-casino-green" : "bg-casino-blue"}
                    >
                      {transaction.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-white">{transaction.username || "N/A"}</TableCell>
                  <TableCell
                    className={`font-semibold ${
                      transaction.type === "deposit" ? "text-casino-green" : " text-red-400"
                    }`}
                  >
                    {transaction.type === "deposit" ? "+" : "-"}${transaction.amount}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={transaction.status === "completed" ? "default" : "secondary"}
                      className={transaction.status === "completed" ? "bg-casino-green" : "bg-yellow-500"}
                    >
                      {transaction.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-400">
                    {new Date(transaction.createdAt).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-400 py-8">
                  No transactions available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}