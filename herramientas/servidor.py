# Servidor para probar la web en este ordenador: python3 herramientas/servidor.py [puerto]
# Igual que "python3 -m http.server", pero aguanta muchas conexiones a la vez sin cortarlas.
import functools, http.server, os, socket, sys

class Servidor(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    address_family = socket.AF_INET6
    def server_bind(self):
        self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)  # también 127.0.0.1 y el móvil
        super().server_bind()

carpeta = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
Servidor(("::", puerto), functools.partial(http.server.SimpleHTTPRequestHandler, directory=carpeta)).serve_forever()
