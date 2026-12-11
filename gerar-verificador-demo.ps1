$ErrorActionPreference = "Stop"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js não foi encontrado no PATH."
}

$secure = Read-Host "Digite a nova senha do dashboard demo" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
$js = Join-Path $env:TEMP ("vitalos-demo-verifier-" + [Guid]::NewGuid().ToString("N") + ".cjs")

try {
    $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    if ($plain.Length -lt 1 -or $plain.Length -gt 256) {
        throw "Use uma senha entre 1 e 256 caracteres."
    }

    @'
const { randomBytes, scrypt } = require("node:crypto");
const password = process.env.VITALOS_NEW_DEMO_PASSWORD;
if (!password) {
  console.error("Senha não recebida.");
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
scrypt(password, salt, 64, (error, key) => {
  if (error) {
    console.error("Falha ao gerar o verificador.");
    process.exitCode = 1;
    return;
  }
  console.log("VERIFICADOR=scrypt-v1:" + salt + ":" + key.toString("hex"));
});
'@ | Set-Content -LiteralPath $js -Encoding ASCII

    $env:VITALOS_NEW_DEMO_PASSWORD = $plain
    & node $js
    if ($LASTEXITCODE -ne 0) {
        throw "Node.js não conseguiu gerar o verificador."
    }
}
finally {
    Remove-Item Env:VITALOS_NEW_DEMO_PASSWORD -ErrorAction SilentlyContinue
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    Remove-Item -LiteralPath $js -ErrorAction SilentlyContinue
}
