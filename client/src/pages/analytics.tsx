import { useQuery } from "@tanstack/react-query";
import { BarChart3, Smartphone, MapPin, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard/stats-card";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";
import type { ScanLog } from "@shared/schema";

export default function AnalyticsPage() {
  const { data: scans = [], isLoading } = useQuery<ScanLog[]>({
    queryKey: ["/api/scans"],
  });

  const today = new Date();
  const thirtyDaysAgo = subDays(today, 30);
  
  const scansByDay = eachDayOfInterval({ start: thirtyDaysAgo, end: today }).map((date) => {
    const dayStart = startOfDay(date);
    const dayScans = scans.filter((scan) => {
      const scanDate = new Date(scan.scannedAt!);
      return startOfDay(scanDate).getTime() === dayStart.getTime();
    });
    return {
      date: format(date, "MMM dd"),
      scans: dayScans.length,
    };
  });

  const deviceTypes = scans.reduce((acc, scan) => {
    const device = scan.deviceType || "Unknown";
    acc[device] = (acc[device] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const deviceData = Object.entries(deviceTypes).map(([name, value]) => ({
    name,
    value,
  }));

  const locationData = scans.reduce((acc, scan) => {
    const location = scan.city || scan.country || "Unknown";
    acc[location] = (acc[location] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topLocations = Object.entries(locationData)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const recentScans = scans
    .sort((a, b) => new Date(b.scannedAt!).getTime() - new Date(a.scannedAt!).getTime())
    .slice(0, 10);

  const totalScans = scans.length;
  const thisWeekScans = scans.filter((scan) => {
    const scanDate = new Date(scan.scannedAt!);
    return scanDate >= subDays(today, 7);
  }).length;

  const COLORS = ['hsl(201, 89%, 28%)', 'hsl(192, 75%, 32%)', 'hsl(210, 65%, 35%)', 'hsl(195, 80%, 30%)'];

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Analytics</h1>
        <div className="grid gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-analytics-title">Analytics</h1>
        <p className="text-muted-foreground mt-1">Track scan activity and insights for your protected items.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Scans"
          value={totalScans}
          description="All-time scans"
          icon={BarChart3}
        />
        <StatsCard
          title="This Week"
          value={thisWeekScans}
          description="Scans in last 7 days"
          icon={TrendingUp}
          trend={{ value: 15, isPositive: true }}
        />
        <StatsCard
          title="Top Device"
          value={deviceData[0]?.name || "N/A"}
          description={`${deviceData[0]?.value || 0} scans`}
          icon={Smartphone}
        />
        <StatsCard
          title="Top Location"
          value={topLocations[0]?.[0] || "N/A"}
          description={`${topLocations[0]?.[1] || 0} scans`}
          icon={MapPin}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Scan Activity</CardTitle>
            <CardDescription>Daily scans over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            {scansByDay.some(d => d.scans > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={scansByDay}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="scans"
                    stroke="hsl(201, 89%, 28%)"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No scan data available yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Device Breakdown</CardTitle>
            <CardDescription>Scans by device type</CardDescription>
          </CardHeader>
          <CardContent>
            {deviceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={deviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {deviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Smartphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No device data available yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Locations</CardTitle>
            <CardDescription>Where your QR codes are being scanned</CardDescription>
          </CardHeader>
          <CardContent>
            {topLocations.length > 0 ? (
              <div className="space-y-4">
                {topLocations.map(([location, count], index) => (
                  <div key={location} className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{location}</p>
                      <div className="w-full bg-muted rounded-full h-2 mt-1">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${(count / totalScans) * 100}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{count} scans</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No location data available yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest scan events</CardDescription>
          </CardHeader>
          <CardContent>
            {recentScans.length > 0 ? (
              <div className="space-y-4">
                {recentScans.map((scan) => (
                  <div key={scan.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">QR Code Scanned</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span>{scan.deviceType || "Unknown device"}</span>
                        {scan.city && <span>• {scan.city}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {format(new Date(scan.scannedAt!), "MMM dd, HH:mm")}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
