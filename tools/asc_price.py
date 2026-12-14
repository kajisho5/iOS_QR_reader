#!/usr/bin/env python3
"""Prints the Pro price on one App Store storefront, as App Store Connect has it (default: USA → "$4.99").

The English App Store screenshots show this price on the purchase screen (docs/DESIGN_1.4.md §4): Apple sets
every storefront's price from the Japanese base price, so it is read here instead of being written down.

Usage: BUNDLE_ID=... IAP_PRODUCT_ID=... ASC_* python3 asc_price.py [TERRITORY]
"""
import datetime
import os
import sys

from asc_app_urls import call

SYMBOLS = {"USA": "$"}


def main():
    territory = sys.argv[1] if len(sys.argv) > 1 else "USA"
    app = call("GET", "/v1/apps", **{"filter[bundleId]": os.environ["BUNDLE_ID"]})["data"][0]
    iap = next(i for i in call("GET", f"/v1/apps/{app['id']}/inAppPurchasesV2")["data"]
               if i["attributes"]["productId"] == os.environ["IAP_PRODUCT_ID"])
    schedule = call("GET", f"/v2/inAppPurchases/{iap['id']}/iapPriceSchedule")["data"]["id"]
    today = datetime.date.today().isoformat()
    for relation in ("manualPrices", "automaticPrices"):
        res = call("GET", f"/v1/inAppPurchasePriceSchedules/{schedule}/{relation}",
                   **{"filter[territory]": territory, "include": "inAppPurchasePricePoint", "limit": "50"})
        points = {p["id"]: p["attributes"]["customerPrice"] for p in res.get("included", [])
                  if p["type"] == "inAppPurchasePricePoints"}
        for price in res.get("data", []):
            a = price["attributes"]
            if (a.get("startDate") or "0000") <= today and (a.get("endDate") or "9999") > today:
                point = price["relationships"]["inAppPurchasePricePoint"]["data"]["id"]
                print(f"{SYMBOLS.get(territory, '')}{float(points[point]):.2f}")
                return
    raise SystemExit(f"no current price for {territory}")


if __name__ == "__main__":
    main()
