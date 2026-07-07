import { useState } from "react";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  QrCode,
  Trash2,
  Edit3,
  BarChart3,
  Search,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const utils = trpc.useUtils();
  const { data: qrList, isLoading } = trpc.qr.list.useQuery();

  const deleteQr = trpc.qr.delete.useMutation({
    onSuccess: () => {
      toast.success("QR eliminado");
      utils.qr.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateQr = trpc.qr.update.useMutation({
    onSuccess: () => {
      toast.success("QR actualizado");
      setEditingId(null);
      utils.qr.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const filtered = qrList?.filter(
    (qr) =>
      qr.name.toLowerCase().includes(search.toLowerCase()) ||
      qr.slug.toLowerCase().includes(search.toLowerCase()) ||
      qr.targetUrl.toLowerCase().includes(search.toLowerCase())
  );

  const saveEdit = () => {
    if (!editingId) return;
    updateQr.mutate({
      id: editingId,
      name: editName,
      targetUrl: editUrl,
      description: editDesc || undefined,
    });
  };

  const totalScans = qrList?.reduce((sum, qr) => sum + (qr.scanCount ?? 0), 0) ?? 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gestiona todos tus códigos QR dinámicos desde un solo lugar.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Total QR Codes
                  </p>
                  <p className="text-3xl font-bold">{qrList?.length ?? 0}</p>
                </div>
                <QrCode className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Total Escaneos
                  </p>
                  <p className="text-3xl font-bold">{totalScans}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Promedio Escaneos/QR
                  </p>
                  <p className="text-3xl font-bold">
                    {qrList?.length
                      ? Math.round(totalScans / qrList.length)
                      : 0}
                  </p>
                </div>
                <RefreshCw className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar por nombre, slug o URL..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Mis Códigos QR</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                Cargando...
              </div>
            ) : filtered?.length === 0 ? (
              <div className="text-center py-12">
                <QrCode className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500 mb-4">
                  {search
                    ? "No se encontraron resultados"
                    : "No tienes QR codes creados todavía"}
                </p>
                {!search && (
                  <Link to="/">
                    <Button>Crear mi primer QR</Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>URL Destino</TableHead>
                      <TableHead className="text-right">Escaneos</TableHead>
                      <TableHead>Creado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered?.map((qr) => (
                      <TableRow key={qr.id}>
                        <TableCell className="font-medium">
                          {editingId === qr.id ? (
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-40"
                            />
                          ) : (
                            qr.name
                          )}
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                            {qr.slug}
                          </code>
                        </TableCell>
                        <TableCell>
                          {editingId === qr.id ? (
                            <Input
                              value={editUrl}
                              onChange={(e) => setEditUrl(e.target.value)}
                              className="w-48"
                            />
                          ) : (
                            <span className="text-sm text-gray-600 dark:text-gray-400 truncate max-w-[200px] block">
                              {qr.targetUrl}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {qr.scanCount ?? 0}
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {new Date(qr.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {editingId === qr.id ? (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={saveEdit}
                                  disabled={updateQr.isPending}
                                >
                                  <RefreshCw
                                    className={`h-4 w-4 ${
                                      updateQr.isPending
                                        ? "animate-spin"
                                        : ""
                                    }`}
                                  />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setEditingId(null)}
                                >
                                  Cancelar
                                </Button>
                              </>
                            ) : (
                              <>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                      <Edit3 className="h-4 w-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Editar QR</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4 pt-4">
                                      <div className="space-y-2">
                                        <Label>Nombre</Label>
                                        <Input
                                          defaultValue={qr.name}
                                          onChange={(e) =>
                                            setEditName(e.target.value)
                                          }
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label>URL de destino</Label>
                                        <Input
                                          defaultValue={qr.targetUrl}
                                          onChange={(e) =>
                                            setEditUrl(e.target.value)
                                          }
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label>Descripción</Label>
                                        <Input
                                          defaultValue={qr.description ?? ""}
                                          onChange={(e) =>
                                            setEditDesc(e.target.value)
                                          }
                                        />
                                      </div>
                                      <Button
                                        onClick={() => {
                                          setEditingId(qr.id);
                                          setEditName(qr.name);
                                          setEditUrl(qr.targetUrl);
                                          setEditDesc(qr.description ?? "");
                                          setTimeout(saveEdit, 0);
                                        }}
                                        disabled={updateQr.isPending}
                                      >
                                        Guardar cambios
                                      </Button>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                                <Link to={`/qr/${qr.slug}`}>
                                  <Button variant="ghost" size="sm">
                                    <BarChart3 className="h-4 w-4" />
                                  </Button>
                                </Link>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    if (
                                      confirm(
                                        "¿Estás seguro de eliminar este QR?"
                                      )
                                    ) {
                                      deleteQr.mutate({ id: qr.id });
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
