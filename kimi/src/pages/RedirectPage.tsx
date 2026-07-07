import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { trpc } from "@/providers/trpc";
import { Loader2, AlertCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RedirectPage() {
  const { slug } = useParams<{ slug: string }>();
  const [countdown, setCountdown] = useState(3);
  const [manualUrl, setManualUrl] = useState<string | null>(null);

  const { data: qr, isLoading, error } = trpc.qr.getBySlug.useQuery(
    { slug: slug ?? "" },
    { retry: false }
  );

  useEffect(() => {
    if (qr?.targetUrl) {
      // Try to redirect via backend first
      window.location.href = `/r/${slug}`;
      
      // Fallback: if after 2 seconds we're still here, show manual redirect
      const timer = setTimeout(() => {
        setManualUrl(qr.targetUrl);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [qr, slug]);

  useEffect(() => {
    if (manualUrl && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (manualUrl && countdown === 0) {
      window.location.href = manualUrl;
    }
  }, [manualUrl, countdown]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600 dark:text-gray-400">Redirigiendo...</p>
        </div>
      </div>
    );
  }

  if (error || !qr) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center max-w-md px-4">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h1 className="text-xl font-bold mb-2">QR no encontrado</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Este código QR no existe o ha sido eliminado.
          </p>
          <a href="/">
            <Button variant="outline">Volver al inicio</Button>
          </a>
        </div>
      </div>
    );
  }

  if (manualUrl) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center max-w-md px-4">
          <ExternalLink className="h-12 w-12 mx-auto mb-4 text-blue-500" />
          <h1 className="text-xl font-bold mb-2">Redirección</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Serás redirigido a:
          </p>
          <code className="text-sm bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-lg block mb-4 break-all">
            {manualUrl}
          </code>
          <p className="text-sm text-gray-500 mb-4">
            Redirigiendo en {countdown} segundos...
          </p>
          <a href={manualUrl}>
            <Button>Ir ahora</Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
        <p className="text-gray-600 dark:text-gray-400">
          Redirigiendo a {qr.targetUrl}...
        </p>
      </div>
    </div>
  );
}
