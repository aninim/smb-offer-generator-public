cd /workspace/kudosurf/v6-work
python3 -I build_v6.py && rm -rf /tmp/r6 && mkdir /tmp/r6 && cp "Kudo Surf pitch v6.pptx" /tmp/r6/v6.pptx && (cd /tmp/r6 && soffice --headless --convert-to pdf v6.pptx >/dev/null 2>&1)
mkdir -p renders; rm -f renders/*.png; pdftoppm -png -r 150 /tmp/r6/v6.pdf renders/slide; ls renders
