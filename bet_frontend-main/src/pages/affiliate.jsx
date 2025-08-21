import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Copy, 
  Share2, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Gift,
  CheckCircle,
  ExternalLink,
  Star,
  Crown,
  Trophy
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AffiliatePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Redirect if not logged in
  if (!user) {
    setLocation('/auth');
    return null;
  }

  const [affiliateData, setAffiliateData] = useState({
    referralCode: user?.username || 'USER123',
    totalEarnings: 2450.75,
    thisMonthEarnings: 180.50,
    totalReferrals: 23,
    activeReferrals: 18,
    clickCount: 156,
    conversionRate: 14.7,
    tier: 'Gold',
    nextTierProgress: 65
  });

  const [recentReferrals] = useState([
    { id: 1, username: 'player001', joined: '2024-08-19', earnings: 45.20, status: 'active' },
    { id: 2, username: 'gamer456', joined: '2024-08-18', earnings: 32.80, status: 'active' },
    { id: 3, username: 'winner789', joined: '2024-08-17', earnings: 67.50, status: 'inactive' },
    { id: 4, username: 'lucky123', joined: '2024-08-16', earnings: 23.10, status: 'active' },
    { id: 5, username: 'betking', joined: '2024-08-15', earnings: 89.30, status: 'active' }
  ]);

  const [commissionTiers] = useState([
    { tier: 'Bronze', minReferrals: 0, commission: '15%', bonus: '₹500' },
    { tier: 'Silver', minReferrals: 10, commission: '20%', bonus: '₹1,000' },
    { tier: 'Gold', minReferrals: 25, commission: '25%', bonus: '₹2,500' },
    { tier: 'Platinum', minReferrals: 50, commission: '30%', bonus: '₹5,000' },
    { tier: 'Diamond', minReferrals: 100, commission: '35%', bonus: '₹10,000' }
  ]);

  const referralLink = `https://babu88.com/register?ref=${affiliateData.referralCode}`;

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied!",
        description: `${type} copied to clipboard`,
      });
    });
  };

  const shareReferralLink = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join BABU88 - Premium Gaming Platform',
        text: `Join me on BABU88 and get exclusive bonuses! Use my referral code: ${affiliateData.referralCode}`,
        url: referralLink,
      });
    } else {
      copyToClipboard(referralLink, 'Referral link');
    }
  };

  const getTierIcon = (tier) => {
    switch (tier) {
      case 'Bronze': return <Star className="w-4 h-4 text-orange-600" />;
      case 'Silver': return <Star className="w-4 h-4 text-gray-400" />;
      case 'Gold': return <Crown className="w-4 h-4 text-yellow-500" />;
      case 'Platinum': return <Crown className="w-4 h-4 text-purple-500" />;
      case 'Diamond': return <Trophy className="w-4 h-4 text-blue-400" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-black p-4 pt-20">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Affiliate Program</h1>
          <p className="text-slate-300 text-lg">
            Share your code, earn rewards! Get up to 35% commission on referrals
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-900/50 to-green-800/30 border-green-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-400 text-sm font-medium">Total Earnings</p>
                  <p className="text-2xl font-bold text-white">₹{affiliateData.totalEarnings}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/50 to-blue-800/30 border-blue-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-400 text-sm font-medium">This Month</p>
                  <p className="text-2xl font-bold text-white">₹{affiliateData.thisMonthEarnings}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border-purple-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-400 text-sm font-medium">Total Referrals</p>
                  <p className="text-2xl font-bold text-white">{affiliateData.totalReferrals}</p>
                </div>
                <Users className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-900/50 to-yellow-800/30 border-yellow-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-400 text-sm font-medium">Current Tier</p>
                  <div className="flex items-center gap-2">
                    <p className="text-2xl font-bold text-white">{affiliateData.tier}</p>
                    {getTierIcon(affiliateData.tier)}
                  </div>
                </div>
                <Gift className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800/50">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="share">Share & Earn</TabsTrigger>
            <TabsTrigger value="referrals">My Referrals</TabsTrigger>
            <TabsTrigger value="tiers">Commission Tiers</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Quick Stats */}
              <Card className="bg-slate-800/80 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Click Count</span>
                    <span className="text-white font-semibold">{affiliateData.clickCount}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Conversion Rate</span>
                    <span className="text-green-400 font-semibold">{affiliateData.conversionRate}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Active Referrals</span>
                    <span className="text-blue-400 font-semibold">{affiliateData.activeReferrals}</span>
                  </div>
                  <div className="pt-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-slate-300">Next Tier Progress</span>
                      <span className="text-white">{affiliateData.nextTierProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${affiliateData.nextTierProgress}%` }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Referral Code Card */}
              <Card className="bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border-yellow-500/30">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Gift className="w-5 h-5 text-yellow-400" />
                    Your Referral Code
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-yellow-500/30">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-yellow-400">{affiliateData.referralCode}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(affiliateData.referralCode, 'Referral code')}
                        className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <Alert className="border-yellow-500/30 bg-yellow-900/20">
                    <Gift className="w-4 h-4 text-yellow-400" />
                    <AlertDescription className="text-yellow-100">
                      Share this code with friends to earn commission on their deposits and bets!
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Share & Earn Tab */}
          <TabsContent value="share" className="space-y-6">
            <Card className="bg-slate-800/80 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Share Your Referral Link</CardTitle>
                <p className="text-slate-300">Share your unique link and start earning commissions</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <label className="text-white font-medium">Your Referral Link:</label>
                  <div className="flex gap-2">
                    <Input
                      value={referralLink}
                      readOnly
                      className="bg-slate-900/50 border-slate-600 text-white"
                    />
                    <Button
                      onClick={() => copyToClipboard(referralLink, 'Referral link')}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={shareReferralLink}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-slate-900/50 border-slate-600">
                    <CardContent className="p-4 text-center">
                      <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                      <h3 className="text-white font-semibold mb-1">Share with Friends</h3>
                      <p className="text-slate-300 text-sm">Invite friends to join and play</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-900/50 border-slate-600">
                    <CardContent className="p-4 text-center">
                      <DollarSign className="w-8 h-8 text-green-400 mx-auto mb-2" />
                      <h3 className="text-white font-semibold mb-1">Earn Commission</h3>
                      <p className="text-slate-300 text-sm">Get up to 35% on their activity</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-900/50 border-slate-600">
                    <CardContent className="p-4 text-center">
                      <Gift className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                      <h3 className="text-white font-semibold mb-1">Bonus Rewards</h3>
                      <p className="text-slate-300 text-sm">Unlock tier bonuses and perks</p>
                    </CardContent>
                  </Card>
                </div>

                <Alert className="border-green-500/30 bg-green-900/20">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-100">
                    <strong>Pro Tip:</strong> Share on social media, gaming forums, or with your gaming friends for best results!
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals" className="space-y-6">
            <Card className="bg-slate-800/80 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Recent Referrals</CardTitle>
                <p className="text-slate-300">Track your referred users and earnings</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentReferrals.map((referral) => (
                    <div
                      key={referral.id}
                      className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg border border-slate-600"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                          {referral.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-semibold">{referral.username}</p>
                          <p className="text-slate-400 text-sm">Joined: {referral.joined}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-green-400 font-semibold">₹{referral.earnings}</p>
                        <Badge
                          variant={referral.status === 'active' ? 'default' : 'secondary'}
                          className={referral.status === 'active' ? 'bg-green-600' : 'bg-gray-600'}
                        >
                          {referral.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Commission Tiers Tab */}
          <TabsContent value="tiers" className="space-y-6">
            <Card className="bg-slate-800/80 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Commission Tiers</CardTitle>
                <p className="text-slate-300">Unlock higher commissions by referring more users</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {commissionTiers.map((tier, index) => (
                    <Card
                      key={tier.tier}
                      className={`border-2 transition-all ${
                        tier.tier === affiliateData.tier
                          ? 'border-yellow-500 bg-yellow-900/20'
                          : 'border-slate-600 bg-slate-900/30'
                      }`}
                    >
                      <CardHeader className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          {getTierIcon(tier.tier)}
                          <CardTitle className="text-white">{tier.tier}</CardTitle>
                          {tier.tier === affiliateData.tier && (
                            <Badge className="bg-yellow-500 text-black">Current</Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="text-center space-y-3">
                        <div>
                          <p className="text-slate-300 text-sm">Min Referrals</p>
                          <p className="text-white font-bold text-lg">{tier.minReferrals}+</p>
                        </div>
                        <div>
                          <p className="text-slate-300 text-sm">Commission Rate</p>
                          <p className="text-green-400 font-bold text-xl">{tier.commission}</p>
                        </div>
                        <div>
                          <p className="text-slate-300 text-sm">Tier Bonus</p>
                          <p className="text-yellow-400 font-bold text-lg">{tier.bonus}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
