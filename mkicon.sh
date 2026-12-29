set -e
command -v convert >/dev/null || { sudo apt-get update -qq; sudo apt-get install -y -qq imagemagick; }
command -v rsvg-convert >/dev/null || { sudo apt-get update -qq; sudo apt-get install -y -qq librsvg2-bin; }
rsvg-convert -w 1024 -h 1024 "$1/icon.svg" -o "$1/icon.png"
I="$1/icon.png"; R="$1/android/app/src/main/res"
for x in mdpi:48:108 hdpi:72:162 xhdpi:96:216 xxhdpi:144:324 xxxhdpi:192:432; do
 IFS=: read d a b <<< "$x"; m="$R/mipmap-$d"; mkdir -p "$m"
 convert "$I" -resize ${a}x${a} "$m/ic_launcher.png"
 cp "$m/ic_launcher.png" "$m/ic_launcher_round.png"
 convert "$I" -resize $((b*78/100))x -background none -gravity center -extent ${b}x${b} "$m/ic_launcher_foreground.png"
done
mkdir -p "$R/mipmap-anydpi-v26"
for n in ic_launcher ic_launcher_round; do
 echo '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>' > "$R/mipmap-anydpi-v26/$n.xml"
done
echo '<resources><color name="ic_launcher_background">#0a7480</color></resources>' > "$R/values/ic_launcher_background.xml"
for f in "$R"/drawable*/splash.png; do
 read w h <<< "$(identify -format '%w %h' "$f")"; s=$(( (w<h?w:h)*35/100 ))
 convert -size ${w}x${h} xc:'#06323c' \( "$I" -resize ${s}x${s} \) -gravity center -composite "$f"
done
