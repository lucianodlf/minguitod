# AWS: cuenta, facturación e identidad (guía de aprendizaje)

Conceptos y decisiones de la configuración de AWS de MinguitoD, escritos para reutilizarlos en otro proyecto chico que quiera costo cero o casi cero. El paso a paso de este proyecto está en `docs/deploy-aws.md`; esto explica el porqué.

Fuentes consultadas el 2026-12-11. AWS cambia rápido: releer las referencias antes de repetir algo.

## 1. Dos formas de registrarse en AWS

AWS hoy ofrece dos registros distintos y **no se mezclan**: cada uno tiene su propia facturación y su propia organización.

| | Sign up for AWS (advanced), la cuenta "clásica" | Sign up for AWS (new), la "experiencia nueva" |
|---|---|---|
| Entrada | Consola con email + contraseña (root) | `settings.aws.com` con AWS Builder ID o login social |
| Unidad de trabajo | Cuenta AWS (ID de 12 dígitos) | Proyectos (cada uno es una cuenta) bajo una cuenta de gestión |
| Root, IAM, Identity Center | Sí | No: solo dueño del proyecto y miembros del equipo |
| Control de gasto | Budgets (solo alertan) | Spend limits (pausan el proyecto), mínimo USD 20 |
| Para qué sirve | Control total, IaC completo, varias cuentas | Empezar rápido con defaults |

Regla práctica: para un proyecto con IaC (CDK/CloudFormation), Identity Center y OIDC desde GitHub, usar **la clásica**. Si se creó la otra por error, cerrarla (sección 6).

**AWS Builder ID** es un perfil personal y gratis (lo usan la experiencia nueva y herramientas como Kiro). No es una cuenta AWS y no factura por sí mismo.

Referencias:
- https://docs.aws.amazon.com/accounts/latest/reference/use-aws-settings.html
- https://docs.aws.amazon.com/accounts/latest/reference/close-account-new-experience.html

## 2. Free plan, Paid plan y cómo no gastar

- **Free plan** (cuentas nuevas): créditos y sin cobros, pero la cuenta se cierra sola a los 6 meses o al agotar créditos. No admite los planes flat-rate de CloudFront.
- **Paid plan**: la cuenta no vence. Los servicios **Always Free** (cuotas mensuales permanentes) siguen siendo gratis; lo que las supera se cobra.
- **Budgets**: avisan por email (real o pronosticado) pero **no frenan** el gasto. Son gratis en cantidad baja.
- **Planes flat-rate de CloudFront**: precio fijo por distribución, con un nivel Free. Es la forma de ponerle techo al costo del CDN. Antes de suscribirse, leer qué pasa al superar los límites del plan.

Criterio de este proyecto: Paid plan, quedarse en Always Free (S3, CloudFront, ACM, IAM, Budgets) y, si aparece un cargo, desactivar recursos antes que pagar.

Referencias:
- https://aws.amazon.com/free/
- https://docs.aws.amazon.com/PricingPlanManager/latest/UserGuide/plans.html
- https://aws.amazon.com/about-aws/whats-new/2025/11/aws-flat-rate-pricing-plans
- https://aws.amazon.com/aws-cost-management/aws-budgets/pricing/

## 3. AWS Organizations

Una **organización** agrupa cuentas bajo una **management account**, la que la creó y la que paga. Las demás son **member accounts**.

- Con "all features" habilitadas se pueden usar SCP (políticas que limitan a las cuentas miembro) e integrar servicios como Identity Center.
- Una organización **solo ve sus propias cuentas**. Las cuentas de otro registro (por ejemplo, la experiencia nueva) no aparecen y no se pueden mover acá: las cuentas de proyecto pertenecen a un Builder ID y no pueden salir de su organización.
- Comprobar desde la CLI con la cuenta de gestión:

```bash
aws organizations describe-organization
```

```bash
aws organizations list-accounts
```

Referencia: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_troubleshoot.html

## 4. IAM Identity Center (no operar como root)

**Root** es la identidad del email de registro: puede todo, incluido cerrar la cuenta. Se protege con MFA y no se usa en el día a día. **Identity Center** da usuarios con credenciales temporales y un portal de acceso.

### Conceptos

- **Organization instance vs account instance.** La organization instance se habilita en la management account, hay una sola por organización y soporta todo (permisos en varias cuentas, multi-región). Es la recomendada. La account instance es para una sola cuenta y tiene menos funciones.
- **Organizations no es obligatorio**, pero si existe la organización tiene que tener "all features".
- **Región primaria**: se elige al habilitar y **no se puede cambiar**. El portal y el `sso_region` de la CLI viven ahí.
- **Configuración de la instancia:**
  - *Single-Region*: cifrado con **AWS owned key** (sin costo), sin regiones extra. Es la opción para un proyecto personal.
  - *Multi-Region*: réplica en otra región para resiliencia. Requiere una **customer managed KMS key** multi-región, que AWS crea con la etiqueta `CreatedBy: IAM Identity Center` y **cobra por mes y por uso**.
  - *Custom*: elegir clave y regiones a mano.
  - Se puede pasar a una customer managed key o agregar regiones más tarde; la región primaria no.
- **Permission set**: plantilla de políticas IAM (por ejemplo `AdministratorAccess`). Al asignar usuario + permission set + cuenta, Identity Center crea en esa cuenta un rol IAM administrado (`AWSReservedSSO_...`) y lo mantiene sincronizado. Una vez habilitados, no se pueden deshabilitar.
- **Mínimo privilegio**: además del permission set de administrador, crear uno más restringido (por ejemplo `PowerUserAccess`, que no gestiona usuarios IAM) y elegirlo para el trabajo diario.
- **Duración de sesión**: se configura por permission set, de 1 h (default) a 12 h. No conviene alargarla más de lo necesario.
- **Relay state**: URL de la consola a la que se redirige al entrar desde el portal (por ejemplo, la consola de CloudFront en `us-east-1`). Se configura por permission set.
- **Account access manager**: alternativa para asignar roles IAM existentes cuando un permission set no alcanza (trust policies a medida). No hace falta en un proyecto chico.

### Conectar la CLI

`aws configure sso` pide:

| Pregunta | Qué poner |
|---|---|
| SSO session name | Un nombre cualquiera (por ejemplo, el usuario) |
| SSO start URL | La **AWS access portal URL**: consola de Identity Center → Dashboard o Settings. Por defecto tiene la forma `https://d-xxxxxxxxxx.awsapps.com/start` |
| SSO region | La región primaria de la instancia |
| SSO registration scopes | `sso:account:access` (el default) |

Después abre el navegador para autorizar, lista las cuentas y los roles (permission sets) disponibles, y pide la región y el formato por defecto del perfil. Las credenciales duran lo que diga la sesión; se renuevan con `aws sso login --profile <perfil>`.

### Primer ingreso: qué usuario y contraseña usar

El login que abre el navegador es el del **portal de Identity Center**, no el de root ni el de un usuario IAM. Son directorios distintos: el email y la contraseña de root no sirven ahí.

- **Usuario:** el *username* con el que se creó el usuario en Identity Center (puede no ser el email). Se ve en Identity Center → Users.
- **Contraseña:** no existe hasta que se define. Al crear el usuario, AWS envía un email de invitación con un link para fijarla (revisar spam). Si se perdió, Users → usuario → **Reset password**: la consola ofrece mandar un email o generar una contraseña de un solo uso (no verificado contra la documentación).
- Si la instancia exige MFA, el primer ingreso pide registrar un dispositivo.

### Qué escribe `aws configure sso` y qué es el perfil

No crea ningún usuario IAM ni access keys. Solo agrega configuración local en `~/.aws/config`:

```ini
[sso-session lucianodlf]          # dónde y cómo autenticarse
sso_start_url = https://<AWS_IDENTITY_STORE_ID>.awsapps.com/start
sso_region = us-east-1
sso_registration_scopes = sso:account:access

[profile minguitod]               # qué cuenta y rol usar
sso_session = lucianodlf
sso_account_id = <AWS_ACCOUNT_ID>
sso_role_name = AdministratorAccess
```

- `aws sso login --profile minguitod` autentica en el navegador y guarda un token; la CLI lo cambia por **credenciales temporales** del rol. No quedan secretos permanentes en disco.
- El nombre `minguitod` es solo una etiqueta local para elegir cuenta y rol (`--profile` o `AWS_PROFILE`). El usuario de Identity Center no queda atado al proyecto: sirve para toda la organización, y otros perfiles pueden reutilizar la misma `sso-session`.
- Si se deja vacío "Default client Region", el perfil queda sin `region`; los scripts de `infra/scripts/` la fijan por su cuenta (`_common.sh`).
- Verificación: `aws sts get-caller-identity --profile minguitod`. El ARN debe contener `AWSReservedSSO_AdministratorAccess` y no `root`.

### Skills y MCP de AWS que ofrece la CLI

Al terminar, `aws configure sso` pregunta si configurar skills y el servidor MCP de AWS para los agentes de código instalados. Opciones y lo que se eligió el 2026-12-13:

| Pregunta | Opciones | Elegido |
|---|---|---|
| Configurar skills y MCP de AWS | `y` / `n` / `never` (no vuelve a preguntar) | `y` |
| Instalar las 28 skills por defecto | `Y` / `n` | `Y` |
| Configurar la conexión al MCP | `Y` / `n` | `y` |

Resultado, verificado en el equipo:

- **Skills:** 28 carpetas en `~/.claude/skills` (Claude Code) y `~/.agents/skills/` (Gemini CLI, detectado automáticamente). Incluyen servicios que este proyecto no usa (Bedrock, SageMaker, App Monetization, Textract), que solo suman ruido al listado de skills.
- **MCP:** entrada `aws-mcp` en `~/.claude.json` y `~/.gemini/settings.json`. Lanza `uvx mcp-proxy-for-aws@latest https://aws-mcp.us-east-1.api.aws/mcp`, que firma las llamadas con las credenciales del perfil de AWS. Todo lo que haga el agente por ese MCP corre con el rol del perfil (`AdministratorAccess`).
- **Duplicados:** el plugin `aws-core` de Claude Code ya trae las mismas skills y el mismo MCP (`plugin:aws-core:aws-mcp`), así que hoy conviven dos instalaciones.
- **Perfil del MCP:** en `~/.claude.json`, la entrada del proyecto MinguitoD tiene `AWS_MCP_PROXY_PROFILES=lucianodlf`, que es el perfil de login como root (`login_session` con el ARN de root). Debería apuntar a `minguitod`. La entrada global no fija perfil y usa `AWS_PROFILE`.
- Consecuencia con la regla de `CLAUDE.md` ("nunca ejecutar comandos contra la cuenta"): el MCP la deja técnicamente al alcance del agente. Mitigación posible: un permission set de solo lectura (`ReadOnlyAccess`) para el perfil que use el MCP.

Referencias:
- https://docs.aws.amazon.com/singlesignon/latest/userguide/organization-instances-identity-center.md
- https://docs.aws.amazon.com/singlesignon/latest/userguide/identity-center-prerequisites.md
- https://docs.aws.amazon.com/singlesignon/latest/userguide/permissionsetsconcept.md
- https://docs.aws.amazon.com/singlesignon/latest/userguide/multi-region-iam-identity-center.md
- https://docs.aws.amazon.com/singlesignon/latest/userguide/howtosessionduration.md
- https://docs.aws.amazon.com/singlesignon/latest/userguide/howtopermrelaystate.md
- https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html

## 5. KMS: tipos de clave y costo

| Tipo | Dónde vive | Quién la administra | Costo |
|---|---|---|---|
| Customer managed key | Tu cuenta | Vos (política, rotación, borrado) | Cargo mensual + por uso |
| AWS managed key (`aws/<servicio>`) | Tu cuenta | AWS, solo para ese servicio | Sin cargo mensual, cobra por uso. Tipo legado |
| AWS owned key | Cuenta del servicio | El servicio, no se ve ni se audita | Gratis |

Para costo cero, elegir AWS owned key cuando el servicio la ofrece (Identity Center Single-Region, SSE-S3 en buckets).

Referencia: https://docs.aws.amazon.com/kms/latest/developerguide/concepts.md

## 6. Cerrar cosas sin dejar cargos

**Experiencia nueva:**
1. Cerrar cada proyecto (settings.aws.com → proyecto → **Close project**). Queda 90 días en "post-closure" y solo se reabre contactando a Support.
2. Cerrar la **cuenta de gestión** (Project → Actions → **Close management account**). La documentación dice que hacen falta los dos cierres para no recibir más cargos.
3. Opcional: borrar el Builder ID (solo después de cerrar la cuenta de gestión). Se pierde el acceso a toda herramienta que lo use.
- El método de pago se puede reemplazar pero no quitar, y el consumo previo al cierre llega facturado el mes siguiente.

**Cuenta clásica:** solo root puede cerrarla, y antes hay que cerrar o sacar las cuentas miembro de su organización. También tiene 90 días de post-closure.

Referencias:
- https://docs.aws.amazon.com/accounts/latest/reference/close-project.html
- https://docs.aws.amazon.com/accounts/latest/reference/close-account-new-experience.html
- https://docs.aws.amazon.com/accounts/latest/reference/manage-payment-method.html
- https://repost.aws/knowledge-center/error-closing-aws-account

## 7. Consola: varias sesiones

**Turn on multi-session** (menú de la cuenta) permite hasta cinco identidades abiertas a la vez en el mismo navegador (root, IAM, roles de Identity Center, de una o varias cuentas). Cambia la URL de la consola a un subdominio por sesión. Es una preferencia del navegador: no agrega cuentas a Organizations.

Referencia: https://docs.aws.amazon.com/awsconsolehelpdocs/latest/gsg/multisession.html

## Checklist para un proyecto nuevo

1. Registrarse con **AWS (advanced)**, activar MFA en root y pasar a Paid plan si el proyecto va a durar más de 6 meses.
2. Crear un Budget chico con alertas por email.
3. Habilitar Organizations con all features y una organization instance de Identity Center **Single-Region** con AWS owned key, en la región de trabajo.
4. Crear tu usuario, asignarle un permission set de administrador y otro más restringido; configurar la duración de sesión.
5. `aws configure sso` con la URL del portal; dejar de usar root.
6. Infraestructura con IaC y servicios Always Free; deploy desde CI con OIDC, sin access keys.
7. Si se activó algo por error, cerrarlo completo (proyecto **y** cuenta de gestión).
