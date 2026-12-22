#!/bin/sh
# 打包：sh arvin/src/build.sh（three 0.187＋esbuild 借用 promo-video 的 node_modules，共用工具在 high-ticket-10/_src/lib.js）
cd "$(dirname "$0")"
NM=../../../singroom-project/promo-video/node_modules
NODE_PATH="$NM" "$NM/@esbuild/win32-x64/esbuild.exe" scene.js --bundle --minify --target=es2022 --format=iife --legal-comments=eof --outfile=../scene.js --log-level=error
