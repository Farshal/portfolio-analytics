import pandas as pd, json, os

SRC = r"D:\Data\Sample - Superstore.csv"
OUT = r"D:\Portofolio\analytics-app\public\data"

for enc in ("utf-8", "cp1252", "latin-1"):
    try:
        df = pd.read_csv(SRC, encoding=enc)
        break
    except Exception:
        continue

df.columns = [c.strip().replace("\ufeff", "") for c in df.columns]
df["Order Date"] = pd.to_datetime(df["Order Date"], errors="coerce", format="%m/%d/%Y")
for c in ("Sales", "Profit", "Discount", "Quantity"):
    df[c] = pd.to_numeric(df[c], errors="coerce")

out = pd.DataFrame({
    "date": df["Order Date"].dt.strftime("%Y-%m-%d"),
    "cat": df["Category"],
    "sub": df["Sub-Category"],
    "region": df["Region"],
    "segment": df["Segment"],
    "sales": df["Sales"].round(2),
    "qty": df["Quantity"].fillna(0).astype("int64"),
    "disc": df["Discount"].round(3),
    "profit": df["Profit"].round(2),
})

path = os.path.join(OUT, "superstore.json")
with open(path, "w", encoding="utf-8") as f:
    json.dump({"rows": out.fillna("").values.tolist(), "cols": list(out.columns)},
              f, ensure_ascii=False, separators=(",", ":"))

print(json.dumps({
    "encoding": enc,
    "rows": int(len(out)),
    "file_kb": round(os.path.getsize(path) / 1024, 1),
    "sales_total": round(float(df["Sales"].sum()), 2),
    "profit_total": round(float(df["Profit"].sum()), 2),
    "margin_pct": round(float(df["Profit"].sum() / df["Sales"].sum() * 100), 2),
    "negative_profit_rows": int((df["Profit"] < 0).sum()),
    "date_min": str(out["date"].min()),
    "date_max": str(out["date"].max()),
}, indent=2))
