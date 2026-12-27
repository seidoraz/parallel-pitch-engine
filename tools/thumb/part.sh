#!/bin/bash
# part.sh <out.png> <props json> [scale]
cd /home/claude/parallel-pitch-engine; npx remotion still ${B:-/tmp/bth} Part $1 --props="$2" --browser-executable=/usr/bin/google-chrome --log=error --image-format=png --scale=${3:-1} 2>&1 | grep -iE "error" | head -5
