import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

export default function DepositForm({ onSuccess, onCancel }) {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bkash');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!amount || parseFloat(amount) < 1) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount (minimum $1)",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await apiRequest('POST', '/api/wallet/deposit', {
        amount: parseFloat(amount),
        method: paymentMethod,
      });

      if (!response.ok) {
        throw new Error('Failed to initiate payment');
      }

      const { paymentUrl } = await response.json();
      if (paymentUrl) {
        window.location.href = paymentUrl; // Redirect to payment gateway
      } else {
        throw new Error('No payment URL received');
      }
    } catch (error) {
      console.error('Deposit error:', error);
      toast({
        title: "Deposit Failed",
        description: error.message || "An error occurred during deposit",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 shadow-xl">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg py-4">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
          </svg>
          Deposit Funds
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-5">
        <div className="bg-white p-4 rounded-lg border border-blue-100 shadow-sm">
          <Label htmlFor="amount" className="text-sm font-medium text-gray-700 mb-2 block">
            Deposit Amount ($)
          </Label>
          <Input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="1"
            max="10000"
            step="0.01"
            placeholder="Enter amount (minimum $1)"
            className="text-lg py-6 border-blue-200 focus:border-blue-400 focus:ring-blue-400"
          />
        </div>

        <div className="bg-white p-4 rounded-lg border border-blue-100 shadow-sm">
          <Label htmlFor="paymentMethod" className="text-sm font-medium text-gray-700 mb-2 block">
            Payment Method
          </Label>
          <Select value={paymentMethod} onValueChange={setPaymentMethod}>
            <SelectTrigger className="w-full border-blue-200 focus:ring-blue-400 focus:border-blue-400">
              <SelectValue placeholder="Select payment method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bkash">bKash</SelectItem>
              <SelectItem value="nagad">Nagad</SelectItem>
              <SelectItem value="card">Credit/Debit Card</SelectItem>
              <SelectItem value="bank">Bank Transfer</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          <Button
            onClick={() => setAmount('10')}
            variant={amount === '10' ? 'default' : 'outline'}
            size="sm"
            className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200"
          >
            $10
          </Button>
          <Button
            onClick={() => setAmount('25')}
            variant={amount === '25' ? 'default' : 'outline'}
            size="sm"
            className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200"
          >
            $25
          </Button>
          <Button
            onClick={() => setAmount('50')}
            variant={amount === '50' ? 'default' : 'outline'}
            size="sm"
            className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200"
          >
            $50
          </Button>
          <Button
            onClick={() => setAmount('100')}
            variant={amount === '100' ? 'default' : 'outline'}
            size="sm"
            className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200"
          >
            $100
          </Button>
        </div>

        <div className="space-y-3 pt-2">
          <Button
            onClick={handleSubmit}
            disabled={!amount || parseFloat(amount) < 1 || loading}
            className="w-full py-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold shadow-md transition-all"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              `Deposit $${amount} via ${paymentMethod}`
            )}
          </Button>

          <Button
            variant="outline"
            onClick={onCancel}
            className="w-full border-gray-300 text-gray-600 hover:bg-gray-100"
            disabled={loading}
          >
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}