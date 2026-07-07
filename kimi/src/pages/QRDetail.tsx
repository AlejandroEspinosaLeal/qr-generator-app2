import { useParams, Link } from "react-router-dom";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  QrCode,
  Copy,
  Download,
  ArrowLeft,
  ExternalLink,
  MousePointerClick,
  Globe,
  Clock,
  BarChart3,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function QRDetail() {
  const { id } = useParams<{ id: string }>();
  const slug = id ?? "";

  const { data: qr, isLoading: qrLoading } = trpc.qr.getBySlug.useQuery({
    slug,
  });

  const { data: stats } = trpc.qr.stats.useQuery(
    { id: qr?.id ?? 0 },
    { enabled: !!qr?.id }
  );

  const { data: qrImage } = trpc.qr.generateImage.useQuery(
    {
      slug,
      fgColor: qr?.fgColor ?? "#000000",
      bgColor: qr?.bgColor ?? "#FFFFFF",
      size: 512,
    },
    { enabled: !!qr }
  );

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copiado al portapapeles");
  };

  const downloadQR = () => {
    if (!qrImage?.dataUrl) return;
    const link = document.createElement("a");
    link.href = qrImage.dataUrl;
    link.download = `qr-${slug}-hd.png`;
    link.click();
    toast.success("QR descargado en alta calidad");
  };

  if (qrLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          Cargando...
        </div>
      </div>
    );
  }

  if (!qr) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">QR no encontrado</h1>
          <Link to="/dashboard">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const redirectUrl = `${window.location.origin}/r/${qr.slug}`;

  // Format daily scans data for chart
  const chartData =
    stats?.dailyScans.map((d) => ({
      date: new Date(d.date).toLocaleDateString("es-ES", {
        month: "short",
        day: "numeric",
      }),
      escaneos: d.count,
    })) ?? [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            to="/dashboard"
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al Dashboard
          </Link>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold">{qr.name}</h1>
            <Badge variant="secondary">{qr.scanCount ?? 0} escaneos</Badge>
          </div>
          {qr.description && (
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {qr.description}
            </p>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* QR Image */}
          <div>
            <Card>
              <CardContent className="pt-6 flex flex-col items-center">
                {qrImage?.dataUrl && (
                  <>
                    <div className="bg-white p-4 rounded-lg border mb-4">
                      <img
                        src={qrImage.dataUrl}
                        alt={`QR ${qr.name}`}
                        className="w-64 h-64"
                      />
                    </div>
                    <div className="w-full space-y-3">
                      <div className="flex items-center gap-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <code className="flex-1 text-xs truncate">
                          {redirectUrl}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(redirectUrl)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={downloadQR}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Descargar PNG (HD)
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-sm">Información</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Globe className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">URL Destino</p>
                    <a
                      href={qr.targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                    >
                      {qr.targetUrl.length > 40
                        ? qr.targetUrl.substring(0, 40) + "..."
                        : qr.targetUrl}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <QrCode className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Slug</p>
                    <code className="text-sm">{qr.slug}</code>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Creado</p>
                    <p className="text-sm">
                      {new Date(qr.createdAt).toLocaleDateString("es-ES", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MousePointerClick className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Total Escaneos</p>
                    <p className="text-sm font-bold">{qr.scanCount ?? 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Escaneos por día</CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar
                        dataKey="escaneos"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Aún no hay datos de escaneos</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Scans */}
            <Card>
              <CardHeader>
                <CardTitle>Escaneos recientes</CardTitle>
              </CardHeader>
              <CardContent>
                {stats?.recentScans && stats.recentScans.length > 0 ? (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {stats.recentScans.map((scan) => (
                      <div
                        key={scan.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <MousePointerClick className="h-4 w-4 text-blue-500" />
                          <div>
                            <p className="text-sm font-medium">
                              {scan.ipAddress ?? "IP desconocida"}
                            </p>
                            {scan.userAgent && (
                              <p className="text-xs text-gray-500 truncate max-w-md">
                                {scan.userAgent}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="text-xs text-gray-400">
                          {new Date(scan.createdAt).toLocaleString("es-ES")}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    No hay escaneos registrados todavía
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
