#!/usr/bin/env bash
set -euo pipefail
IMAGE="forecast:0.1.0"
cd "$(dirname "$0")/.."
docker build -t "$IMAGE" .
docker save "$IMAGE" | sudo k3s ctr images import -
echo "Imported $IMAGE into k3s containerd."
sudo k3s ctr images ls | grep forecast
