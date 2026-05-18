#!/bin/bash

# shellcheck disable=SC2162
read -p "Apakah Anda yakin ingin menghancurkan project ini? [y/N] " confirm
if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
  echo "Penghancuran project dibatalkan."
  exit 0
fi

# shellcheck disable=SC2035
rm -rf *
rm -rf .agent .air.toml .dockerignore .git .github .gitignore .agents .env.example

git clone https://github.com/omni-ce/omni-ce-react-go.git .
