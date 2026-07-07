import { useState } from "react";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  QrCode,
  Copy,
  Download,
  ExternalLink,
  Palette,
  RefreshCw,
} from "lucide-react";

export default function Home() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [size, setSize] = useState(256);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const utils = trpc.useUtils();
  const createQr = trpc.qr.create.useMutation({
    onSuccess: (data) => {
      setCreatedSlug(data.slug);
      toast.success("QR dinámico creado exitosamente");
      utils.qr.list.invalidate();
    },
    onError: (err) => {
      toast.error("Error: " + err.message);
    },
  });

  const { data: qrImage } = trpc.qr.generateImage.useQuery(
    {
      slug: createdSlug ?? "demo",
      fgColor,
      bgColor,
      size,
    },
    { enabled: !!createdSlug, refetchInterval: false }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) {
      toast.error("Nombre y URL son obligatorios");
      return;
    }
    createQr.mutate({
      name: name.trim(),
      targetUrl: url.trim(),
      description: description.trim() || undefined,
      fgColor,
      bgColor,
      size,
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copiado al portapapeles");
  };

  const downloadQR = () => {
    if (!qrImage?.dataUrl) return;
    const link = document.createElement("a");
    link.href = qrImage.dataUrl;
    link.download = `qr-${createdSlug}.png`;
    link.click();
    toast.success("QR descargado");
  };

  const redirectUrl = createdSlug
    ? `${window.location.origin}/r/${createdSlug}`
    : "";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Form */}
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">
                Crea tu QR Dinámico
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Genera códigos QR que puedes editar en cualquier momento sin
                reimprimirlos.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del QR *</Label>
                <Input
                  id="name"
                  placeholder="Ej: Mi campaña de marketing"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">URL de destino *</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://ejemplo.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción (opcional)</Label>
                <Textarea
                  id="description"
                  placeholder="Breve descripción para identificar este QR"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                <Palette className="h-4 w-4" />
                {showAdvanced ? "Ocultar" : "Mostrar"} opciones avanzadas
              </button>

              {showAdvanced && (
                <Card className="border-blue-100 dark:border-blue-900">
                  <CardContent className="pt-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fgColor">Color QR</Label>
                        <div className="flex gap-2">
                          <Input
                            id="fgColor"
                            type="color"
                            value={fgColor}
                            onChange={(e) => setFgColor(e.target.value)}
                            className="w-12 h-10 p-1"
                          />
                          <Input
                            value={fgColor}
                            onChange={(e) => setFgColor(e.target.value)}
                            className="flex-1"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bgColor">Color fondo</Label>
                        <div className="flex gap-2">
                          <Input
                            id="bgColor"
                            type="color"
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}
                            className="w-12 h-10 p-1"
                          />
                          <Input
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}
                            className="flex-1"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="size">
                        Tamaño: {size}px
                      </Label>
                      <input
                        id="size"
                        type="range"
                        min={128}
                        max={1024}
                        step={64}
                        value={size}
                        onChange={(e) => setSize(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={createQr.isPending}
              >
                {createQr.isPending ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <QrCode className="h-4 w-4 mr-2" />
                )}
                {createQr.isPending ? "Creando..." : "Crear QR Dinámico"}
              </Button>
            </form>
          </div>

          {/* Preview */}
          <div className="flex flex-col items-center">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle className="text-center">Vista previa</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center space-y-6">
                {qrImage?.dataUrl ? (
                  <>
                    <div className="bg-white p-4 rounded-lg border">
                      <img
                        src={qrImage.dataUrl}
                        alt="QR Code"
                        className="max-w-full"
                        style={{ width: size, height: size }}
                      />
                    </div>
                    <div className="w-full space-y-3">
                      <div className="flex items-center gap-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <code className="flex-1 text-sm truncate">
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
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={downloadQR}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Descargar PNG
                        </Button>
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() =>
                            window.open(`/qr/${createdSlug}`, "_blank")
                          }
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Ver detalle
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                    <QrCode className="h-24 w-24 mb-4 opacity-30" />
                    <p className="text-center">
                      Completa el formulario y crea tu QR para ver la vista
                      previa
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {createdSlug && (
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg max-w-md w-full">
                <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  ¿Qué sigue?
                </h3>
                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li>Descarga tu QR e imprímelo</li>
                  <li>El QR apunta a: {redirectUrl}</li>
                  <li>
                    Puedes cambiar la URL destino desde el Dashboard en cualquier
                    momento
                  </li>
                  <li>Monitorea los escaneos en tiempo real</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
