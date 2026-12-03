#!/bin/bash
# usage: shot3.sh name WxH scrollY url
cp /tmp/nk/index.html /tmp/nk/_t.html
sed -i "s#</body>#<script>addEventListener('load',function(){setTimeout(function(){scrollTo(0,$3)},400)})</script></body>#" /tmp/nk/_t.html
cd /tmp/nk && (python3 -m http.server 8765 >/dev/null 2>&1 & echo $! > /tmp/hs.pid; sleep 1; timeout 60 google-chrome --headless=new --no-sandbox --enable-unsafe-swiftshader --use-angle=swiftshader --ignore-gpu-blocklist --hide-scrollbars --virtual-time-budget=9000 --window-size="$2" --screenshot="/downloads/nk-$1.png" "http://localhost:8765/_t.html" >/dev/null 2>&1; kill $(cat /tmp/hs.pid))
