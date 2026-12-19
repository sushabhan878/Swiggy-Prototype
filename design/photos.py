import urllib.request as u,concurrent.futures as c
ids="1563379091339-03246963d4d9 1513104890138-7c749659a591 1568901346375-23c9450c58cd 1603894584373-5ac82b2ae398 1569718212165-3a8278d5f624 1589302168068-964664d93dc0 1601050690597-df0568f70950 1586190848861-99aa4a171e90 1603133872878-684f208fb84b 1550547660-d9450f859349 1574071318508-1cdbab80d002 1563805042-7684c019e1cb 1461023058943-07fcbe16d735 1565557623262-b51c2513a641 1585937421612-70a008356fbe 1633945274405-b6c8069047b0 1612929633738-8fe44f7ec841 1626777552726-4a6b54c97e46".split()
def get(i):
 for q in ['?auto=format&fit=crop&w=800&q=80','','?w=800']:
  try:
   from PIL import Image
   import io
   a=Image.open(io.BytesIO(u.urlopen('https://images.unsplash.com/photo-'+ids[i]+q,timeout=7).read()));a.thumbnail((950,900));a.convert('RGB').save('public/'+str(i)+'.jpg',quality=90);return
  except:pass
with c.ThreadPoolExecutor(12) as pool:list(pool.map(get,range(len(ids))))
