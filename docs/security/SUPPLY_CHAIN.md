# Cadena de suministro

Los dos package-lock.json y los digests de Docker fijan los insumos principales. apk exige versiones mínimas corregidas dentro de la rama Alpine. Para una reconstrucción bit a bit usa un espejo con snapshot aprobado y registra digest final. CI instala sin scripts de ciclo de vida. Revisa identidad del mantenedor, similitud de nombres, actividad, licencia, dependencias transitivas y scripts antes de añadir paquetes.

Ejecuta npm audit signatures en raíz y con --prefix contracts. Genera CycloneDX con npm sbom --sbom-format=cyclonedx y revisa las licencias del inventario. Las firmas de registro y la procedencia disponible no garantizan ausencia de código malicioso. Valida SHA256SUMS desde un canal confiable. Protege rama, runners, permisos y entorno de publicación. Usa OIDC de infraestructura para credenciales efímeras cuando haya despliegue.

Dependabot abre actualizaciones. CI ejecuta Gitleaks, CodeQL en push, Trivy y ZAP baseline manual solo contra localhost. Revisa las etiquetas de imágenes de herramientas antes de promoverlas. Los PR no reciben secretos. Bloquea altas y críticas. Una excepción requiere identificador, versión, exposición comprobada, responsable, aprobación independiente, mitigación, seguimiento y fecha de vencimiento. Sin excepciones preaprobadas.
