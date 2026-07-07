import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Database, Shield } from "lucide-react";

export default function ApiDocs() {
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  const endpoints = [
    {
      method: "GET",
      path: "/api/trpc/qr.list",
      description: "Listar todos los códigos QR",
      response: `[
  {
    "id": 1,
    "slug": "abc123",
    "name": "Mi QR",
    "targetUrl": "https://ejemplo.com",
    "scanCount": 42,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]`,
    },
    {
      method: "GET",
      path: "/api/trpc/qr.getBySlug",
      description: "Obtener un QR por su slug",
      params: "?input={\"slug\":\"abc123\"}",
      response: `{
  "id": 1,
  "slug": "abc123",
  "name": "Mi QR",
  "targetUrl": "https://ejemplo.com",
  "fgColor": "#000000",
  "bgColor": "#FFFFFF",
  "size": 256,
  "scanCount": 42,
  "createdAt": "2024-01-01T00:00:00.000Z"
}`,
    },
    {
      method: "POST",
      path: "/api/trpc/qr.create",
      description: "Crear un nuevo QR dinámico",
      body: `{
  "name": "Mi Campaña",
  "targetUrl": "https://ejemplo.com",
  "description": "Opcional",
  "fgColor": "#000000",
  "bgColor": "#FFFFFF",
  "size": 256
}`,
      response: `{
  "id": 1,
  "slug": "abc123",
  "name": "Mi Campaña",
  "targetUrl": "https://ejemplo.com",
  "createdAt": "2024-01-01T00:00:00.000Z"
}`,
    },
    {
      method: "POST",
      path: "/api/trpc/qr.update",
      description: "Actualizar un QR existente",
      body: `{
  "id": 1,
  "name": "Nuevo nombre",
  "targetUrl": "https://nueva-url.com"
}`,
      response: `{
  "id": 1,
  "slug": "abc123",
  "name": "Nuevo nombre",
  "targetUrl": "https://nueva-url.com",
  "updatedAt": "2024-01-02T00:00:00.000Z"
}`,
    },
    {
      method: "POST",
      path: "/api/trpc/qr.delete",
      description: "Eliminar un QR",
      body: `{
  "id": 1
}`,
      response: `{
  "success": true
}`,
    },
    {
      method: "GET",
      path: "/api/trpc/qr.stats",
      description: "Obtener estadísticas de un QR",
      params: "?input={\"id\":1}",
      response: `{
  "qr": { ... },
  "recentScans": [...],
  "dailyScans": [
    { "date": "2024-01-01", "count": 10 }
  ]
}`,
    },
    {
      method: "GET",
      path: "/api/trpc/qr.generateImage",
      description: "Generar imagen QR en base64",
      params: "?input={\"slug\":\"abc123\",\"size\":512}",
      response: `{
  "dataUrl": "data:image/png;base64,iVBORw0...",
  "redirectUrl": "https://tudominio.com/r/abc123"
}`,
    },
    {
      method: "GET",
      path: "/r/:slug",
      description: "Endpoint de redirección (no tRPC)",
      response: `HTTP 302 Redirect -> URL destino`,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            API para Desarrolladores
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Integra la generación y gestión de QR dinámicos en tus aplicaciones.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium">Base URL</p>
                      <code className="text-xs text-gray-500">{baseUrl}</code>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Database className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="text-sm font-medium">Protocolo</p>
                      <p className="text-xs text-gray-500">tRPC + HTTP</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-purple-500" />
                    <div>
                      <p className="text-sm font-medium">Autenticación</p>
                      <p className="text-xs text-gray-500">
                        Pública (sin auth)
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Código de ejemplo</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="js">
                  <TabsList className="w-full">
                    <TabsTrigger value="js" className="flex-1">
                      JS
                    </TabsTrigger>
                    <TabsTrigger value="curl" className="flex-1">
                      cURL
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="js">
                    <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-3 rounded-lg overflow-x-auto">
                      <code>{`// Crear un QR
const res = await fetch(
  "${baseUrl}/api/trpc/qr.create",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Mi QR",
      targetUrl: "https://ejemplo.com"
    })
  }
);
const data = await res.json();
console.log(data.result.data.slug);
// -> "abc123"`}</code>
                    </pre>
                  </TabsContent>
                  <TabsContent value="curl">
                    <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-3 rounded-lg overflow-x-auto">
                      <code>{`curl -X POST \\
  ${baseUrl}/api/trpc/qr.create \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Mi QR",
    "targetUrl": "https://ejemplo.com"
  }'`}</code>
                    </pre>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Endpoints */}
          <div className="lg:col-span-3 space-y-4">
            {endpoints.map((ep, i) => (
              <Card key={i}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        ep.method === "GET"
                          ? "default"
                          : ep.method === "POST"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {ep.method}
                    </Badge>
                    <code className="text-sm font-mono">{ep.path}</code>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {ep.description}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {ep.params && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">
                        Query Parameters
                      </p>
                      <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded block">
                        {ep.params}
                      </code>
                    </div>
                  )}
                  {ep.body && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">
                        Body
                      </p>
                      <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-3 rounded-lg overflow-x-auto">
                        <code>{ep.body}</code>
                      </pre>
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-1">
                      Response
                    </p>
                    <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-3 rounded-lg overflow-x-auto">
                      <code>{ep.response}</code>
                    </pre>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
