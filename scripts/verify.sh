#!/bin/sh
echo "=== Verificando base de datos ==="
sqlite3 data/whatsapp.db ".tables" 2>/dev/null || echo "DB no encontrada (normal si no se ha iniciado)"

echo ""
echo "=== Status del bot ==="
if [ -f tmp/status.json ]; then
  cat tmp/status.json
else
  echo "status.json no encontrado (bot no iniciado)"
fi

echo ""
echo "=== API Status ==="
curl -s http://localhost:3000/api/status | python3 -m json.tool 2>/dev/null || \
  curl -s http://localhost:3000/api/status 2>/dev/null || \
  echo "API no disponible (ejecutar npm run dev primero)"
