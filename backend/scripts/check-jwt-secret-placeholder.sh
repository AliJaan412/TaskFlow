#!/usr/bin/env bash
# Fails if the committed appsettings.json ever stops using the placeholder
# Jwt:Secret. Real secrets must only be supplied via Jwt__Secret env var,
# dotnet user-secrets, or the deployment's secret manager - never committed.
set -euo pipefail

FILE="$(dirname "$0")/../TaskFlow.Api/appsettings.json"
PLACEHOLDER="REPLACE_WITH_A_STRONG_SECRET_AT_LEAST_32_CHARS_LONG"

if ! grep -q "\"Secret\": \"$PLACEHOLDER\"" "$FILE"; then
    echo "ERROR: $FILE's Jwt:Secret no longer matches the placeholder value."
    echo "Do not commit a real JWT secret. Set it via the Jwt__Secret environment"
    echo "variable, dotnet user-secrets, or your deployment's secret manager instead."
    exit 1
fi

echo "OK: $FILE still uses the placeholder Jwt:Secret."
