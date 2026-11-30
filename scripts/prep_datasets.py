import pandas as pd, numpy as np, json, os, re

OUT = r"D:\Portofolio\analytics-app\public\data"
os.makedirs(OUT, exist_ok=True)
report = {}

def dump(name, obj):
    p = os.path.join(OUT, name)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    report[name] = round(os.path.getsize(p) / 1024, 1)

def clean_num(s):
    return pd.to_numeric(s, errors="coerce")

# ---------------- FASHION / GAYANARA ----------------
D = r"D:\Data\Assignment\Dataset"
orders = pd.read_csv(os.path.join(D, "3. orders.csv"))
items  = pd.read_csv(os.path.join(D, "2. order_items.csv"))
prods  = pd.read_csv(os.path.join(D, "4. products.csv"))
custs  = pd.read_csv(os.path.join(D, "1. customers.csv"))

orders["order_date"] = pd.to_datetime(orders["order_date"], errors="coerce")
orders["discount_amount_idr"] = clean_num(orders["discount_amount_idr"]).fillna(0)

# --- VERIFY CV CLAIM: revenue loss from cancelled/returned ---
status_counts = orders["order_status"].value_counts().to_dict()
loss_statuses = ["cancelled", "returned"]
mask_loss = orders["order_status"].isin(loss_statuses)
loss_val = orders.loc[mask_loss, "total_amount_idr"].sum()
total_val = orders["total_amount_idr"].sum()
report["_cv_claim_check"] = {
    "status_counts": {k: int(v) for k, v in status_counts.items()},
    "loss_orders": int(mask_loss.sum()),
    "loss_value_idr": int(loss_val),
    "total_order_value_idr": int(total_val),
    "loss_pct": round(loss_val / total_val * 100, 2),
    "cv_said": {"loss_idr": 229_000_000, "pct": 15.3},
}

orders_out = pd.DataFrame({
    "id": orders["order_id"],
    "date": orders["order_date"].dt.strftime("%Y-%m-%d"),
    "amt": orders["total_amount_idr"].astype("int64"),
    "prov": orders["shipping_province"],
    "city": orders["shipping_city"],
    "pay": orders["payment_method"],
    "status": orders["order_status"],
    "courier": orders["courier"],
    "disc": orders["discount_amount_idr"].astype("int64"),
    "ship": orders["shipping_cost_idr"].astype("int64"),
})
dump("fashion_orders.json", {
    "rows": orders_out.fillna("").values.tolist(),
    "cols": list(orders_out.columns),
})

items_out = items[["order_id", "product_id", "quantity", "subtotal_idr"]].copy()
items_out.columns = ["oid", "pid", "qty", "sub"]
dump("fashion_items.json", {
    "rows": items_out.values.tolist(),
    "cols": list(items_out.columns),
})

prod_out = prods[["product_id", "name", "category", "sub_category", "price_idr", "brand", "avg_rating"]].copy()
prod_out.columns = ["id", "name", "cat", "subcat", "price", "brand", "rating"]
dump("fashion_products.json", {
    "rows": prod_out.fillna("").values.tolist(),
    "cols": list(prod_out.columns),
})

# NO PII: drop name/email/phone
cust_out = custs[["customer_id", "province", "registration_date", "gender", "age_group"]].copy()
cust_out.columns = ["id", "prov", "reg", "gender", "age"]
dump("fashion_customers.json", {
    "rows": cust_out.fillna("").values.tolist(),
    "cols": list(cust_out.columns),
    "_note": "name/email/phone intentionally excluded",
})

# ---------------- LAYOFFS ----------------
lay = pd.read_csv(r"D:\Data\Layoff Project\Data Cleaning\dataset\layoffs.csv")
lay["date"] = pd.to_datetime(lay["date"], errors="coerce", format="mixed")
lay["total_laid_off"] = clean_num(lay["total_laid_off"])
lay["percentage_laid_off"] = clean_num(lay["percentage_laid_off"])
lay["funds_raised_millions"] = clean_num(lay["funds_raised_millions"])
lay_out = pd.DataFrame({
    "company": lay["company"],
    "industry": lay["industry"].fillna("Unknown"),
    "laid": lay["total_laid_off"],
    "pct": lay["percentage_laid_off"],
    "date": lay["date"].dt.strftime("%Y-%m-%d"),
    "stage": lay["stage"].fillna("Unknown"),
    "country": lay["country"].fillna("Unknown"),
    "funds": lay["funds_raised_millions"],
})
report["_layoffs"] = {
    "rows": int(len(lay_out)),
    "total_laid": int(lay["total_laid_off"].sum()),
    "media_rows": int((lay["industry"] == "Media").sum()),
    "media_laid": int(lay.loc[lay["industry"] == "Media", "total_laid_off"].sum()),
    "industries": int(lay["industry"].nunique()),
    "countries": int(lay["country"].nunique()),
}
dump("layoffs.json", {"rows": lay_out.fillna("").values.tolist(), "cols": list(lay_out.columns)})

# ---------------- HR ATTRITION ----------------
hr = pd.read_excel(r"D:\Data\HR Attrition\HR_Attrition_Analysis.xlsx", sheet_name="Raw Data")
hr["AttritionFlag"] = (hr["Attrition"] == "Yes").astype(int)
keep = ["Age", "Attrition", "AttritionFlag", "BusinessTravel", "Department", "DistanceFromHome",
        "Education", "EducationField", "EnvironmentSatisfaction", "Gender", "JobInvolvement",
        "JobLevel", "JobRole", "JobSatisfaction", "MaritalStatus", "MonthlyIncome",
        "NumCompaniesWorked", "OverTime", "PercentSalaryHike", "PerformanceRating",
        "StockOptionLevel", "TotalWorkingYears", "TrainingTimesLastYear",
        "WorkLifeBalance", "YearsAtCompany", "YearsInCurrentRole", "YearsSinceLastPromotion",
        "YearsWithCurrManager"]
hr_out = hr[[c for c in keep if c in hr.columns]].copy()
report["_attrition"] = {
    "rows": int(len(hr_out)),
    "attrition_rate": round(hr["AttritionFlag"].mean() * 100, 2),
    "overtime_yes": round(hr.loc[hr["OverTime"] == "Yes", "AttritionFlag"].mean() * 100, 2),
    "overtime_no": round(hr.loc[hr["OverTime"] == "No", "AttritionFlag"].mean() * 100, 2),
    "cv_said": {"overtime_yes": 30.5, "overtime_no": 10.4},
}
dump("attrition.json", {"rows": hr_out.fillna("").values.tolist(), "cols": list(hr_out.columns)})

# ---------------- BIKE ----------------
bk = pd.read_excel(r"D:\Data\Excel Project\Excel Project Dataset.xlsx", sheet_name="bike_buyers")
bk_out = bk[["ID", "Marital Status", "Gender", "Income", "Children", "Education",
             "Occupation", "Home Owner", "Cars", "Commute Distance", "Region",
             "Age", "Age Bracket", "Purchased Bike"]].copy()
bk_out["Purchased"] = (bk_out["Purchased Bike"] == "Yes").astype(int)
bk_out = bk_out.drop(columns=["Purchased Bike"])
report["_bike"] = {
    "rows": int(len(bk_out)),
    "purchase_rate": round(bk_out["Purchased"].mean() * 100, 2),
    "cv_said_baseline": 48.1,
}
dump("bike.json", {"rows": bk_out.fillna("").values.tolist(), "cols": list(bk_out.columns)})

print(json.dumps(report, indent=2, default=str))
