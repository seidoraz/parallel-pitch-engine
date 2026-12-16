#!/bin/bash
# Mock "YouTube home feed" for thumbnail checks: our variants among plain football-style decoy tiles drawn with ffmpeg
# (colour blocks + text, no real thumbnails). Also writes 168 px and 320 px downscales of every variant.
# usage: scripts/thumb-feed.sh  (reads out/thumbs/thumb{A,B,C,D}.png, writes out/thumbs/feed.png + out/thumbs/mobile/)
set -e
cd "$(dirname "$0")/../out/thumbs"
FONT=/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf
REG=/usr/share/fonts/truetype/google-fonts/Poppins-Regular.ttf
[ -f "$REG" ] || REG=$FONT
T=$(mktemp -d)
mkdir -p mobile
for v in A B C D; do
	ffmpeg -y -loglevel error -i thumb$v.png -vf scale=168:-1:flags=area mobile/thumb${v}_168.png
	ffmpeg -y -loglevel error -i thumb$v.png -vf scale=320:-1:flags=area mobile/thumb${v}_320.png
done
# decoy: bg colour, block colour, big text, text colour
decoy() {
	ffmpeg -y -loglevel error -f lavfi -i "color=c=$2:s=320x180" -vf "drawbox=x=170:y=20:w=130:h=140:color=$3:t=fill,drawbox=x=0:y=120:w=320:h=60:color=black@0.35:t=fill,drawtext=fontfile=$FONT:text='$4':fontsize=40:fontcolor=$5:borderw=3:bordercolor=black:x=16:y=118" -frames:v 1 "$T/$1.png"
}
decoy d1 '#1f7a34' '#e9d34a' 'TOP 10' '#ffe14d'
decoy d2 '#13234f' '#5a7bd8' 'HERE WE GO' 'white'
decoy d3 '#8c1520' '#2a2a2a' 'RANKED' 'white'
decoy d4 '#4b2470' '#ff8a1f' '1 vs 100' '#ffd23f'
# feed tile = thumb (320x180) + duration stamp + title + channel line, on YouTube dark grey
tile() { # out img title channel duration
	ffmpeg -y -loglevel error -i "$2" -vf "scale=320:180:flags=area,pad=344:262:12:12:color=#0f0f0f,drawbox=x=286:y=166:w=44:h=20:color=black@0.8:t=fill,drawtext=fontfile=$FONT:text='$5':fontsize=13:fontcolor=white:x=292:y=168,drawtext=fontfile=$FONT:text='$3':fontsize=14:fontcolor=#f1f1f1:x=12:y=200,drawtext=fontfile=$REG:text='$4':fontsize=12:fontcolor=#aaaaaa:x=12:y=224" -frames:v 1 "$1"
}
TITLE='What If VAR Existed at Every World Cup?'
tile $T/tA.png thumbA.png "$TITLE" 'Parallel Pitch' '5\:27'
tile $T/tB.png thumbB.png "$TITLE" 'Parallel Pitch' '5\:27'
tile $T/tC.png thumbC.png "$TITLE" 'Parallel Pitch' '5\:27'
tile $T/tD.png thumbD.png "$TITLE" 'Parallel Pitch' '5\:27'
tile $T/t1.png $T/d1.png 'Top 10 Goals of the Season' 'Goal Factory' '12\:04'
tile $T/t2.png $T/d2.png 'Every Deadline Day Transfer Confirmed' 'Transfer Desk' '18\:40'
tile $T/t3.png $T/d3.png 'Ranking Every Ballon d Or Winner' 'Footy Lists' '22\:15'
tile $T/t4.png $T/d4.png '1 Pro vs 100 Sunday League Fans' 'Kickabout' '14\:58'
ffmpeg -y -loglevel error -i $T/tA.png -i $T/t1.png -i $T/tB.png -i $T/t2.png -i $T/t3.png -i $T/tC.png -i $T/t4.png -i $T/tD.png \
	-filter_complex "[0][1][2][3]hstack=4[r1];[4][5][6][7]hstack=4[r2];[r1][r2]vstack,pad=iw+12:ih+12:6:6:color=#0f0f0f" feed.png
# phone-size column (2 tiles wide at 168 px) for the small-feed check
ffmpeg -y -loglevel error -i $T/tA.png -i $T/t2.png -i $T/tC.png -i $T/t3.png -i $T/tB.png -i $T/t1.png -i $T/tD.png -i $T/t4.png \
	-filter_complex "[0][1]hstack[a];[2][3]hstack[b];[4][5]hstack[c];[6][7]hstack[d];[a][b][c][d]vstack=4,scale=376:-1:flags=area" mobile/feed-small.png
rm -rf "$T"
echo ok
