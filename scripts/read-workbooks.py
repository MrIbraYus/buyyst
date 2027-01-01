"""Reads the catalogue spreadsheets into JSON for import-catalogue.mjs. Cell values only: no macros, formulas or links are run."""
import sys, zipfile, re, json, xml.etree.ElementTree as ET
NS={"m":"http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
def read(path):
    z=zipfile.ZipFile(path)
    shared=[]
    if "xl/sharedStrings.xml" in z.namelist():
        shared=["".join(t.text or "" for t in si.iter("{%s}t"%NS["m"])) for si in ET.fromstring(z.read("xl/sharedStrings.xml"))]
    wb=ET.fromstring(z.read("xl/workbook.xml")); rels={r.get("Id"):r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    out={}
    for s in wb.find("m:sheets",NS):
        t=rels[s.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")].lstrip("/")
        t=t if t.startswith("xl/") else "xl/"+t
        rows=[]
        for r in ET.fromstring(z.read(t)).iter("{%s}row"%NS["m"]):
            cells={}
            for c in r.findall("m:c",NS):
                col=re.match(r"[A-Z]+",c.get("r")).group(0); v=c.find("m:v",NS); ty=c.get("t")
                if ty=="s": val=shared[int(v.text)]
                elif ty=="inlineStr": val="".join(x.text or "" for x in c.iter("{%s}t"%NS["m"]))
                else: val=v.text if v is not None else ""
                n=0
                for ch in col: n=n*26+ord(ch)-64
                cells[n]=val
            rows.append([cells.get(i,"") for i in range(1,max(cells,default=0)+1)])
        out[s.get("name")]=rows
    return out


def table(rows, header):
    """Rows under the header row, as dictionaries keyed by column title."""
    at = next(i for i, r in enumerate(rows) if header in r)
    names = rows[at]
    return [{n: (r[i] if i < len(r) else "") for i, n in enumerate(names) if n} for r in rows[at + 1:] if any(r)]


if __name__ == "__main__":
    cold = sys.argv[1]
    books = {"1": "batch 1/Buyyst-Products-Filled.xlsx", "2": "batch 2/Buyyst-Products-Batch-02.xlsx", "3": "batch 3/Buyyst-Products-Batch-03.xlsx"}
    out = {"products": []}
    for batch, name in books.items():
        sheets = read(f"{cold}/{name}")
        out["products"] += [{**r, "batch": batch} for r in table(sheets["Product drafts"], "Product name") if r.get("Product name")]
        if batch == "3":
            out["delivery"] = [r for r in table(sheets["Product delivery"], "Code") if r["Code"]]
            out["rates"] = [r for r in table(sheets["Area rates"], "Area name") if r["Area name"]]
    sys.stdout.buffer.write(json.dumps(out, ensure_ascii=False).encode("utf-8"))
