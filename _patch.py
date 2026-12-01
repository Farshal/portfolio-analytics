L = "src/Landing.tsx"
A = "src/App.tsx"

repos = {
 "attrition": "https://github.com/Farshal/hr-attrition-analysis",
 "bike": "https://github.com/Farshal/bike-buyer-segmentation",
 "superstore": "https://github.com/Farshal/superstore-profitability-analysis",
}

# --- Landing.tsx : anchor on the rows: line that follows each stack ---
l = open(L, encoding="utf-8", newline="").read()
lmap = {
 "attrition": '    rows: "1,470 employees',
 "bike": '    rows: "1,000 respondents',
 "superstore": '    rows: "9,994 transactions',
}
for key, anchor in lmap.items():
    assert l.count(anchor) == 1, (key, l.count(anchor))
    ins = '    repo: "%s",\n' % repos[key]
    l = l.replace(anchor, ins + anchor)

# --- App.tsx : anchor on the closing brace that ends each case object ---
a = open(A, encoding="utf-8", newline="").read()
amap = {
 "attrition": "  },\n  bike: {",
 "bike": "  },\n  superstore: {",
 "superstore": "  },\n};",
}
for key, anchor in amap.items():
    assert a.count(anchor) == 1, (key, a.count(anchor))
    ins = '    repo: "%s",\n' % repos[key]
    a = a.replace(anchor, ins + anchor)

open(L, "w", encoding="utf-8", newline="").write(l)
open(A, "w", encoding="utf-8", newline="").write(a)
print("patched")
print("Landing repo count:", l.count("repo:"))
print("App repo count:", a.count("repo:"))
