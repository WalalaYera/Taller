# Dónde está la clave de firma de la app

La app Android se firma siempre con la misma clave. Sin ella no se pueden publicar versiones que se instalen encima de la anterior.

| Qué | Dónde |
|---|---|
| Contraseña de la clave | Bitwarden |
| Archivo `taller.keystore` | Google Drive de la cuenta que tiene la planilla |
| Copia que usa GitHub para compilar | Secrets del repo: `ANDROID_KEYSTORE_BASE64` y `ANDROID_KEYSTORE_PASSWORD` |

El alias de la clave es `taller`. La contraseña y el archivo nunca van en este repo, porque es público.

## Cuándo se necesita

En el día a día, nunca: GitHub firma solo con sus Secrets. La copia hace falta si se borran los Secrets, si el proyecto se muda a otro repo o para compilar una versión firmada en un computador. GitHub no permite leer un Secret después de guardarlo.

## Volver a cargar los Secrets

Con el archivo `taller.keystore` en la carpeta actual y [GitHub CLI](https://cli.github.com) con la sesión iniciada, en PowerShell:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\taller.keystore")) | gh secret set ANDROID_KEYSTORE_BASE64 -R WalalaYera/Taller
gh secret set ANDROID_KEYSTORE_PASSWORD -R WalalaYera/Taller
```

El segundo comando pide la contraseña: se pega la de Bitwarden.

Para comprobar que es la clave correcta, la huella SHA-256 debe coincidir con la que está en el [README](README.md#firma).

## Si se pierde la clave

Los datos no se pierden, porque están en la planilla. Hay que crear una clave nueva, cargarla en los Secrets, y en cada teléfono desinstalar la app, instalar la versión nueva y volver a pegar el enlace personal.
