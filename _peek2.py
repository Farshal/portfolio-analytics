src = open("src/App.tsx", encoding="utf-8").read()
i = src.find("type CaseMeta")
print(src[i:i+600])
