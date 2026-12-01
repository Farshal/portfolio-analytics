for f in ["src/Landing.tsx","src/App.tsx"]:
    src = open(f, encoding="utf-8").read()
    print("=====", f)
    i = src.find('id: "attrition"')
    print(repr(src[i-40:i+1800]))
    print()
