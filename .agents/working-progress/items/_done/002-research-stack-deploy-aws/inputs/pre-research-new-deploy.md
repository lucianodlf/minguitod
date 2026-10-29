## Contexto de pre-research para verificar si la informacion es correcta
>cm Se debe validar si es verifica las opciones de stack y compatibilidad con el uso de free tier para decidir. Tener en cuenta que es la respuesta de otro agente.

>cm Ver la seccion de <links-investigar> para ampliar

<contexto-orientativo>
Para un proyecto de portfolio enfocado en ganar experiencia real con AWS, migrar una aplicación de notas Markdown a una arquitectura serverless es una excelente decisión. Te dará una ventaja competitiva enorme en entrevistas de trabajo, ya que demostrarás que sabes diseñar sistemas desacoplados, escalables y con costo real de USD 0 gracias a la capa gratuita permanente de AWS.

🏗️ Arquitectura Serverless Recomendada para tu App

Para lograr una experiencia limpia en AWS sin riesgo de facturación y con un rendimiento profesional, la estructura ideal para tu app de notas es la siguiente:
[ Frontend: React/Vue/Vite ] ──► [ Amazon CloudFront (CDN) ] ──► [ Amazon S3 (Hosting) ]
                                          │
                                          ▼ (HTTPS Requests)
[ Base de Datos: DynamoDB ] ◄─── [ AWS Lambda (Lógica) ] ◄─── [ Amazon API Gateway ]
1. Frontend (El Editor Markdown): Alojas los archivos estáticos (HTML, JS, CSS) en Amazon S3 y los distribuyes globalmente con Amazon CloudFront.
	• ¿Por qué? Ambos tienen capas gratis generosas. CloudFront te da 1 TB de transferencia mensual gratis para siempre. Tu web cargará al instante en cualquier parte del mundo.
2. Punto de Entrada de la API: Usas Amazon API Gateway para exponer las rutas HTTP (ej: POST /notes, GET /notes/{id}). Este servicio recibe las peticiones del frontend y las redirige a tu función.
	• Capa gratis: 1 millón de llamadas al mes (Always Free).
3. Lógica de Negocio: Una única función AWS Lambda (usando Node.js o Python) con un enrutador interno (como express con serverless-http si programas en JS). Se encarga de procesar el texto Markdown, parsearlo o validar las sesiones de usuario.
	• Capa gratis: 1 millón de peticiones al mes (Always Free).
4. Almacenamiento de Notas: Usas Amazon DynamoDB (Base de datos NoSQL clave-valor). Es perfecta para una app de notas porque cada registro puede ser un JSON que contenga el userId, noteId, title, content (el string Markdown) y updatedAt.
	• Capa gratis: 25 GB de almacenamiento y suficiente capacidad de lectura/escritura para miles de notas diarias (Always Free).

🛠️ Herramientas clave que DEBES usar (Para tu Portfolio)

Desplegar esto haciendo clics en la consola web de AWS no es una buena práctica para el portfolio. Los reclutadores buscan ingenieros que sepan automatizar. Te recomiendo aprender y usar una de estas dos herramientas de Infraestructura como Código (IaC):
• Serverless Framework (Recomendado para empezar): Es la herramienta más popular del ecosistema para desarrolladores. Creas un archivo serverless.yml donde describes tu API Gateway, tus Lambdas y tu base de datos DynamoDB. Con el comando serverless deploy, se encarga de crear todo en AWS automáticamente.
• AWS CDK (Cloud Development Kit): Es la herramienta oficial de AWS. Te permite definir la infraestructura usando código real (TypeScript, Python, etc.). Es muy valorada en entornos corporativos grandes.

💡 Tips de AWS para que tu proyecto destaque en entrevistas

• Implementa Autenticación con AWS Cognito: Si quieres que los usuarios puedan registrarse y guardar sus notas de forma privada, añade Amazon Cognito. Su capa gratuita te permite tener hasta 50,000 usuarios activos mensuales gratis (Always Free) y maneja el login, registro y recuperación de contraseñas de forma segura.
• Maneja el almacenamiento de imágenes en S3: Si tu editor Markdown permite adjuntar imágenes dentro de las notas, no las guardes en la base de datos. Haz que el frontend las suba directamente a un bucket de Amazon S3 y guarda únicamente la URL de la imagen en DynamoDB.
• Monitoreo con CloudWatch: Menciona en tu portafolio o README que configuraste alertas básicas en AWS CloudWatch para revisar si tus Lambdas arrojan errores (status 500) o si hay picos extraños de tráfico.

</contexto-orientativo>


<links-investigar>

- https://docs.aws.amazon.com/agent-toolkit/latest/userguide/what-is-agent-toolkit.md
- https://docs.aws.amazon.com/agent-toolkit/latest/userguide/aws-cli.md

Supuestamente es suficiente esto para instalar agent-toolkit
```
Kit de herramientas de agentes para AWS 
proporciona documentación actualizada, procedimientos probados y barreras de protección de IAM que se configuran mediante un único prompt de configuración en su agente de codificación de IA.

Pegue el siguiente prompt en su agente de codificación (Kiro, Claude Code, Codex o cualquier herramienta compatible con MCP) para empezar a crear en AWS.

Set up Agent Toolkit for AWS by following instructions: https://raw.githubusercontent.com/aws/agent-toolkit-for-aws/refs/heads/main/setup-instructions/setup.md
Su agente hará lo siguiente:

    Instalar la AWS CLI.
    Usar aws login para iniciar su sesión en la AWS CLI.
    Configurar el servidor MCP de AWS y las habilidades principales de AWS.
    Definir reglas personalizables que orienten la forma en que su agente crea en AWS.
```

## AWS
- https://context7.com/websites/aws_amazon_amazondynamodb_developerguide
- https://context7.com/websites/aws_amazon_lambda_dg
- https://context7.com/aws/aws-cli
- https://context7.com/awsdocs/aws-cdk-guide

## serverless framework
- https://context7.com/websites/serverless_framework
- https://www.serverless.com/framework/docs/guides/mcp/setup
- https://github.com/serverless/serverless
- https://www.serverless.com/framework/docs/guides/mcp/aws-integration
- https://www.serverless.com/framework/docs/providers/aws/guide/serverless.yml
- https://www.serverless.com/framework/docs/providers/aws/guide/credentials

</links-investigar>