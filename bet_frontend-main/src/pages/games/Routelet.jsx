"use client"

import { useState, useEffect, useRef } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useWebSocket } from "../../hooks/use-websocket"
import { useAuth } from "../../hooks/use-auth"
import { useIsMobile } from "../../hooks/use-mobile"
import { useToast } from "../../hooks/use-toast"
import { apiRequest } from "@/lib/queryClient"

const Roulette = () => {
  const { isConnected, lastMessage, sendMessage } = useWebSocket()
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const [betAmount, setBetAmount] = useState("")
  const [betType, setBetType] = useState("number")
  const [betValue, setBetValue] = useState("0")
  const [result, setResult] = useState("")
  const [countdown, setCountdown] = useState(10)
  const canvasRef = useRef(null)

  // Fetch real user balance
  const {
    data: balanceData,
    isLoading: balanceLoading,
    error: balanceError,
  } = useQuery({
    queryKey: ["api/wallet/balance"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/wallet/balance", null, user?.token)
      return res.json()
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  })

  const balance = balanceData?.balance || 0

  useEffect(() => {
    if (lastMessage && lastMessage.userId === user?.id) {
      if (lastMessage.type === "roulette_bet") {
        toast({
          title: "Bet Placed",
          description: `Placed $${betAmount} on ${betType}: ${betValue}`,
          variant: "success",
        })
      } else if (lastMessage.type === "roulette_update") {
        animateWheel(lastMessage.result, lastMessage.color)
        const win = lastMessage.winners.find((w) => w.userId === user.id)
        setResult(
          win
            ? `Won $${win.payout}! Number: ${lastMessage.result} (${lastMessage.color})`
            : `Lost! Number: ${lastMessage.result} (${lastMessage.color})`,
        )

        // Invalidate and refetch balance after game result
        queryClient.invalidateQueries({ queryKey: ["api/wallet/balance"] })
        setCountdown(10)
      } else if (lastMessage.type === "error") {
        toast({
          title: "Error",
          description: lastMessage.message,
          variant: "destructive",
        })
      }
    }
  }, [lastMessage, user, betAmount, betType, betValue, queryClient])

  useEffect(() => {
    const timer = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 10)), 1000)
    return () => clearInterval(timer)
  }, [])

  const animateWheel = (number, color) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const radius = canvas.width / 2 - 20

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw wheel background
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
    ctx.fillStyle = "#1a1a1a"
    ctx.fill()
    ctx.strokeStyle = "#FFD700"
    ctx.lineWidth = 4
    ctx.stroke()

    // Draw result section
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius - 20, 0, 2 * Math.PI)
    ctx.fillStyle = color === "red" ? "#EF4444" : color === "black" ? "#000000" : "#10B981"
    ctx.fill()

    // Draw number
    ctx.fillStyle = "white"
    ctx.font = isMobile ? "24px Arial" : "32px Arial"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(number, centerX, centerY)

    // Draw pointer
    ctx.beginPath()
    ctx.moveTo(centerX, 10)
    ctx.lineTo(centerX - 15, 40)
    ctx.lineTo(centerX + 15, 40)
    ctx.closePath()
    ctx.fillStyle = "#FFD700"
    ctx.fill()
  }

  const handleBet = async () => {
    if (!betAmount || Number.parseFloat(betAmount) <= 0 || Number.parseFloat(betAmount) > balance) {
      toast({
        title: "Invalid Bet",
        description: "Please enter a valid bet amount within your balance.",
        variant: "destructive",
      })
      return
    }

    try {
      const res = await apiRequest(
        "POST",
        "/api/games/roulette/bet",
        {
          userId: user.id,
          betAmount: Number.parseFloat(betAmount),
          type: betType,
          value: betValue,
        },
        user.token,
      )

      const data = await res.json()
      if (data.error) throw new Error(data.error)

      // Invalidate and refetch balance after successful bet
      queryClient.invalidateQueries({ queryKey: ["api/wallet/balance"] })

      toast({
        title: "Success",
        description: `Bet of $${betAmount} placed on ${betType}: ${betValue}!`,
        variant: "success",
      })
      setBetAmount("")
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      })
    }
  }

  // Handle balance loading and error states
  const displayBalance = () => {
    if (balanceLoading) return "Loading..."
    if (balanceError) return "Error loading balance"
    return `$${balance.toFixed(2)}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white font-sans">
      {/* Header and Guide */}
      <div className="container mx-auto px-4 py-6">
        <h1 className={`text-${isMobile ? "3xl" : "5xl"} font-bold text-center mb-6 text-blue-300`}>Roulette Royale</h1>
        <div className="bg-gray-800 rounded-lg p-6 mb-6 shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-blue-300">How to Play</h2>
          <ul className="list-disc list-inside text-gray-200 space-y-2">
            <li>Enter a bet amount within your balance ({displayBalance()}).</li>
            <li>Choose a bet type: Number (0-36), Color (Red/Black), or Range (1-18/19-36).</li>
            <li>Click a number, color, or range button to select your bet.</li>
            <li>Click "Place Bet" before the countdown timer reaches 0.</li>
            <li>Watch the wheel spin and see if you win!</li>
            <li>Payouts: Number (35:1), Color (1:1), Range (1:1).</li>
          </ul>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="container mx-auto px-4 flex flex-col md:flex-row gap-6">
        {/* Wheel and Betting Board */}
        <div className="md:w-3/5 flex flex-col items-center">
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={isMobile ? 300 : 400}
              height={isMobile ? 300 : 400}
              className="border-4 border-gray-700 rounded-full shadow-lg mb-6"
              aria-label="Roulette wheel"
            ></canvas>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[15px] border-r-[15px] border-t-[30px] border-l-transparent border-r-transparent border-t-yellow-400"></div>
          </div>

          <div
            className={`grid grid-cols-${isMobile ? "6" : "12"} gap-1 w-full max-w-3xl bg-green-900 p-4 rounded-lg shadow-inner`}
          >
            {Array.from({ length: 37 }, (_, i) => i).map((num) => (
              <button
                key={num}
                onClick={() => {
                  setBetType("number")
                  setBetValue(num.toString())
                }}
                className={`p-2 rounded-lg text-sm font-semibold ${
                  betType === "number" && betValue === num.toString()
                    ? "bg-red-600 ring-2 ring-red-400"
                    : num === 0
                      ? "bg-green-700 hover:bg-green-800"
                      : [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num)
                        ? "bg-red-700 hover:bg-red-800"
                        : "bg-black hover:bg-gray-800"
                } transition-colors text-white disabled:opacity-50 disabled:cursor-not-allowed`}
                aria-label={`Bet on number ${num}`}
                disabled={!user || countdown <= 2 || balanceLoading}
              >
                {num}
              </button>
            ))}
          </div>

          <div className="text-xl md:text-2xl mt-4 text-gray-200" aria-live="polite">
            Next Spin: {countdown}s
          </div>
          <div className="text-xl mt-2 text-yellow-400" aria-live="assertive">
            {result}
          </div>
          <div className="text-lg mt-2 text-gray-300 flex items-center gap-2">
            <span>Balance: {displayBalance()}</span>
            {balanceLoading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>}
          </div>
        </div>

        {/* Controls */}
        <div className="md:w-2/5 p-6 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-blue-300">Place Your Bet</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="betAmount" className="block text-sm font-medium text-gray-300 mb-1">
                Bet Amount ($)
              </label>
              <input
                id="betAmount"
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                placeholder="Enter amount"
                min="1"
                step="0.01"
                max={balance}
                className="w-full p-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                aria-label="Bet amount"
                disabled={!user || countdown <= 2 || balanceLoading}
              />
              <div className="text-xs text-gray-400 mt-1">Available: {displayBalance()}</div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {["red", "black"].map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    setBetType("color")
                    setBetValue(color)
                  }}
                  className={`p-3 rounded-lg font-semibold ${
                    betType === "color" && betValue === color
                      ? color === "red"
                        ? "bg-red-600 ring-2 ring-red-400"
                        : "bg-gray-900 ring-2 ring-gray-400"
                      : color === "red"
                        ? "bg-red-700 hover:bg-red-800"
                        : "bg-gray-700 hover:bg-gray-800"
                  } transition-colors text-white disabled:opacity-50 disabled:cursor-not-allowed`}
                  aria-label={`Bet on ${color}`}
                  disabled={!user || countdown <= 2 || balanceLoading}
                >
                  {color.charAt(0).toUpperCase() + color.slice(1)}
                </button>
              ))}
              {["1-18", "19-36"].map((range) => (
                <button
                  key={range}
                  onClick={() => {
                    setBetType("range")
                    setBetValue(range)
                  }}
                  className={`p-3 rounded-lg font-semibold ${
                    betType === "range" && betValue === range
                      ? "bg-blue-600 ring-2 ring-blue-400"
                      : "bg-blue-700 hover:bg-blue-800"
                  } transition-colors text-white disabled:opacity-50 disabled:cursor-not-allowed`}
                  aria-label={`Bet on ${range}`}
                  disabled={!user || countdown <= 2 || balanceLoading}
                >
                  {range}
                </button>
              ))}
            </div>

            <button
              onClick={handleBet}
              disabled={
                !betAmount ||
                Number.parseFloat(betAmount) <= 0 ||
                Number.parseFloat(betAmount) > balance ||
                !user ||
                countdown <= 2 ||
                balanceLoading
              }
              className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors font-semibold"
              aria-label="Place bet"
            >
              {balanceLoading ? "Loading..." : "Place Bet"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Roulette
