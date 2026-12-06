cd /workspace/kudosurf/v5-work
python3 -I build_v5.py && rm -rf /tmp/r5 && mkdir /tmp/r5 && soffice --headless --convert-to pdf --outdir /tmp/r5 "Kudo Surf x Oren Elimelech – 60-day free pilot v5.pptx" >/dev/null 2>&1
rm -f renders/*.png; pdftoppm -png -r 150 /tmp/r5/*.pdf renders/slide; ls renders
