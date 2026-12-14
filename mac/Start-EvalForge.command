#!/bin/bash
set -eu
cd "$(dirname "$0")"
if curl -fsS --max-time 3 http://127.0.0.1:8767/summary >/dev/null; then
  open http://127.0.0.1:8767/
  exit
fi
if [[ ! -x ef-model ]] && command -v swiftc >/dev/null; then
 swiftc -parse-as-library Model.swift -o ef-model || echo "Use offline scoring without Apple models."
fi
OPEN_BROWSER=1 python3 local.py
