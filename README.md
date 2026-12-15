# acuotasapp.com

Sitio público de aCuotas, listo para GitHub Pages.

| Ruta | Qué es |
|---|---|
| `/` | Página para compradores |
| `/comercios/` | Página para comercios |
| `/demo/` | La app completa (comprador, comercio y operación) con datos de ejemplo guardados en el navegador |
| `/mis-planes/`, `/comercio/`, `/admin/` | Llevan a la vista correspondiente de la demo, hasta que el servidor real esté en línea |

Se arma desde el repo privado `acuotasapp` (`frontend/build.py`). Los cobros son simulados: no hay bancos reales.
Cuando el servidor esté listo (docs/despliegue.md del repo privado), el DNS de acuotasapp.com pasa a ese servidor.
