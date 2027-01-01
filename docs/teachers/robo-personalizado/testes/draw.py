import sys, warnings; warnings.filterwarnings('ignore')
from weasyprint import HTML; import pymupdf
for f in sys.argv[1:]:
    HTML(filename=f).write_pdf(f + '.pdf'); pymupdf.open(f + '.pdf')[0].get_pixmap(dpi=144).save(f.replace('.html', '.png'))
