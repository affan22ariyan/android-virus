import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity } from "lucide-react";
import Chart from "chart.js/auto";

export default function LiveGames() {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    const generateRandomData = () => {
      const games = ["Rocket Crash", "Spin & Win", "Jackpot", "Poker", "Slots"];
      return games.map((game) => ({
        game,
        activePlayers: Math.floor(Math.random() * 500) + 100,
        totalBets: Math.random() * 10000,
      }));
    };

    const updateChart = () => {
      const data = generateRandomData();
      if (chartInstance.current) {
        chartInstance.current.data.datasets[0].data = data.map((item) => item.activePlayers);
        chartInstance.current.data.datasets[1].data = data.map((item) => item.totalBets);
        chartInstance.current.update();
      } else {
        chartInstance.current = new Chart(chartRef.current, {
          type: "bar",
          data: {
            labels: data.map((item) => item.game),
            datasets: [
              {
                label: "Active Players",
                data: data.map((item) => item.activePlayers),
                backgroundColor: "rgba(75, 192, 192, 0.6)",
                borderColor: "rgba(75, 192, 192, 1)",
                borderWidth: 1,
              },
              {
                label: "Total Bets ($)",
                data: data.map((item) => item.totalBets),
                backgroundColor: "rgba(255, 206, 86, 0.6)",
                borderColor: "rgba(255, 206, 86, 1)",
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: "Values",
                  color: "#ffffff",
                },
                ticks: {
                  color: "#ffffff",
                },
                grid: {
                  color: "rgba(255, 255, 255, 0.2)",
                },
              },
              x: {
                ticks: {
                  color: "#ffffff",
                },
                grid: {
                  color: "rgba(255, 255, 255, 0.2)",
                },
              },
            },
            plugins: {
              legend: {
                labels: {
                  color: "#ffffff",
                },
              },
            },
          },
        });
      }
    };

    updateChart();
    const interval = setInterval(updateChart, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-white">Live Games</h3>
        <Button variant="outline" className="text-casino-blue hover:text-casino-gold border-casino-blue/30">
          <Activity className="mr-2 h-4 w-4" />
          Export Live Data
        </Button>
      </div>
      <Card className="bg-casino-navy border border-casino-blue/30 rounded-2xl">
        <CardHeader>
          <CardTitle className="text-white">Live Game Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <canvas ref={chartRef} />
        </CardContent>
      </Card>
    </div>
  );
}