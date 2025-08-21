import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import MainLayout from "./layouts/MainLayout";
import HomePage from "@/pages/home-page.jsx";
import NotFound from "@/pages/not-found.jsx";
import AuthPage from "@/pages/auth-page.jsx";
import Dashboard from "@/pages/dashboard.jsx";
import AdminDashboard from "@/pages/admin/AdminDashboard.jsx";
import AffiliatePage from "@/pages/affiliate.jsx";
import RocketCrashGame from "./pages/games/RocketCrashGame";
import SpinWinGame from "./pages/games/SpinWinGame";
import Jackpot from "@/components/games/Jackpot.jsx";
import DiceRoll from "./pages/games/diceRoll";
import Keno from "./pages/games/keno";
import Blackjack from "./pages/games/blackjack";
import Baccarat from "./pages/games/barcatt";
import Lottery from "./pages/games/lottery";
import Roulette from "./pages/games/Routelet";
import { AuthProvider } from "./hooks/use-auth";
import CasinoHoldem from "./pages/games/casino";
import DepositForm from "./components/payments/DepositForm";
import Eeg88 from "./components/Eeg88";



const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/affiliate" component={AffiliatePage} />
      <Route path="/games/rocket-crash" component={RocketCrashGame} />
      <Route path="/games/spin-win" component={SpinWinGame} />
      <Route path="/games/jackpot" component={Jackpot} />
      <Route path="/games/dice-roll" component={DiceRoll} />
      <Route path="/games/keno" component={Keno} />
      <Route path="/games/blackjack" component={Blackjack} />
      <Route path="/games/barcatt" component={Baccarat} />
      <Route path="/games/lottery" component={Lottery} />
      <Route path="/games/roulette" component={Roulette} />
      <Route path="/games/casino" component={CasinoHoldem} />
      <Route path="/deposit" component={DepositForm} />
      <Route path="/eeg88" component={Eeg88} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MainLayout>
          <Router />
        </MainLayout>
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;