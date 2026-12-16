#!/bin/bash
# Mock "YouTube home feed" for thumbnail checks: our variants among plain football-style decoy tiles drawn with ffmpeg
# (colour blocks + text, no real thumbnails), in dark and light mode, plus 168 px / 320 px downscales and a phone column.
# usage: scripts/thumb-feed.sh [variant ...]   (default: A3 C3 E3; reads out/thumbs/thumb<V>.png)
# writes out/thumbs/feedDark.png, feedLight.png, mobile/thumb<V>_{168,320}.png, mobile/feed{Dark,Light}-small.png
set -e
cd "$(dirname "$0")/../out/thumbs"
VARS=("$@"); [ ${#VARS[@]} -eq 0 ] && VARS=(A3 C3 E3)
FONT=/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf
REG=/usr/share/fonts/truetype/google-fonts/Poppins-Regular.ttf
[ -f "$REG" ] || REG=$FONT
T=$(mktemp -d)
mkdir -p mobile
for v in "${VARS[@]}"; do
	ffmpeg -y -loglevel error -i thumb$v.png -vf scale=168:-1:flags=area mobile/thumb${v}_168.png
	ffmpeg -y -loglevel error -i thumb$v.png -vf scale=320:-1:flags=area mobile/thumb${v}_320.png
done
decoy() { # name bg block text textcolor
	ffmpeg -y -loglevel error -f lavfi -i "color=c=$2:s=320x180" -vf "drawbox=x=170:y=20:w=130:h=140:color=$3:t=fill,drawbox=x=0:y=120:w=320:h=60:color=black@0.35:t=fill,drawtext=fontfile=$FONT:text='$4':fontsize=40:fontcolor=$5:borderw=3:bordercolor=black:x=16:y=118" -frames:v 1 "$T/$1.png"
}
decoy d1 '#1f7a34' '#e9d34a' 'TOP 10' '#ffe14d'
decoy d2 '#13234f' '#5a7bd8' 'HERE WE GO' 'white'
decoy d3 '#8c1520' '#2a2a2a' 'RANKED' 'white'
decoy d4 '#4b2470' '#ff8a1f' '1 vs 100' '#ffd23f'
decoy d5 '#e8e8e8' '#c8102e' 'TACTICS' '#111111'
tile() { # out img title channel duration mode
	if [ "$6" = light ]; then BG='#ffffff'; FG='#0f0f0f'; SUB='#606060'; else BG='#0f0f0f'; FG='#f1f1f1'; SUB='#aaaaaa'; fi
	ffmpeg -y -loglevel error -i "$2" -vf "scale=320:180:flags=area,pad=344:262:12:12:color=$BG,drawbox=x=286:y=166:w=44:h=20:color=black@0.8:t=fill,drawtext=fontfile=$FONT:text='$5':fontsize=13:fontcolor=white:x=292:y=168,drawtext=fontfile=$FONT:text='$3':fontsize=14:fontcolor=$FG:x=12:y=200,drawtext=fontfile=$REG:text='$4':fontsize=12:fontcolor=$SUB:x=12:y=224" -frames:v 1 "$1"
}
TITLE='What If VAR Existed at Every World Cup?'
for mode in dark light; do
	n=0
	for v in "${VARS[@]}"; do tile $T/${mode}_v$n.png thumb$v.png "$TITLE" 'Parallel Pitch' '5\:27' $mode; n=$((n + 1)); done
	tile $T/${mode}_d1.png $T/d1.png 'Top 10 Goals of the Season' 'Goal Factory' '12\:04' $mode
	tile $T/${mode}_d2.png $T/d2.png 'Every Deadline Day Transfer Confirmed' 'Transfer Desk' '18\:40' $mode
	tile $T/${mode}_d3.png $T/d3.png 'Ranking Every Ballon d Or Winner' 'Footy Lists' '22\:15' $mode
	tile $T/${mode}_d4.png $T/d4.png '1 Pro vs 100 Sunday League Fans' 'Kickabout' '14\:58' $mode
	tile $T/${mode}_d5.png $T/d5.png 'How Pep Broke the Back Four' 'Pitch Notes' '16\:31' $mode
	if [ "$mode" = light ]; then PADC='#ffffff'; OUT=feedLight; else PADC='#0f0f0f'; OUT=feedDark; fi
	# 4 x 2 grid: v0 d1 v1 d2 / d3 v2 d4 d5
	ffmpeg -y -loglevel error -i $T/${mode}_v0.png -i $T/${mode}_d1.png -i $T/${mode}_v1.png -i $T/${mode}_d2.png -i $T/${mode}_d3.png -i $T/${mode}_v2.png -i $T/${mode}_d4.png -i $T/${mode}_d5.png \
		-filter_complex "[0][1][2][3]hstack=4[r1];[4][5][6][7]hstack=4[r2];[r1][r2]vstack,pad=iw+12:ih+12:6:6:color=$PADC" -frames:v 1 $OUT.png
	# phone feed at the small (168 px-wide) tile size
	ffmpeg -y -loglevel error -i $T/${mode}_v0.png -i $T/${mode}_d2.png -i $T/${mode}_v1.png -i $T/${mode}_d3.png -i $T/${mode}_v2.png -i $T/${mode}_d1.png \
		-filter_complex "[0][1]hstack[a];[2][3]hstack[b];[4][5]hstack[c];[a][b][c]vstack=3,scale=376:-1:flags=area" -frames:v 1 mobile/${OUT}-small.png
done
rm -rf "$T"
echo ok
