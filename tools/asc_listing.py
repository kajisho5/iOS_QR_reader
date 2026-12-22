#!/usr/bin/env python3
"""Apply appstore/listing.json to App Store Connect. Idempotent; prints each change (no secrets).

Sets: version string (creating a new version when listing.json names one that does not exist yet), copyright,
category, content rights, subtitle, description, keywords, promotional text, what's new (updates only),
availability (the listed territories),
age rating (all "none"), App Review notes, the newest valid build, a free app price, and the In-App Purchase
localization, availability and review note. Things only the account holder can do (review contact name and phone,
submitting for review) are left alone. Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8_BASE64, BUNDLE_ID.
"""
import json
import os
from pathlib import Path

from asc_app_urls import call

LISTING = json.loads((Path(__file__).resolve().parent.parent / "appstore" / "listing.json").read_text())

AGE_STRING_FIELDS = [
    "alcoholTobaccoOrDrugUseOrReferences", "contests", "gamblingSimulated", "gunsOrOtherWeapons",
    "medicalOrTreatmentInformation", "profanityOrCrudeHumor", "sexualContentGraphicAndNudity", "sexualContentOrNudity",
    "horrorOrFearThemes", "matureOrSuggestiveThemes", "violenceCartoonOrFantasy",
    "violenceRealisticProlongedGraphicOrSadistic", "violenceRealistic",
]
AGE_BOOL_FIELDS = [
    "advertising", "gambling", "healthOrWellnessTopics", "lootBox", "messagingAndChat", "parentalControls",
    "ageAssurance", "socialMedia", "socialMediaAgeRestricted", "unrestrictedWebAccess", "userGeneratedContent",
]


def patch(kind, item_id, current, wanted, label, version="v1"):
    changes = {k: v for k, v in wanted.items() if current.get(k) != v}
    if not changes:
        print(f"{label}: already set")
        return
    call("PATCH", f"/{version}/{kind}/{item_id}", {"data": {"type": kind, "id": item_id, "attributes": changes}})
    for k, v in changes.items():
        shown = v if not isinstance(v, str) or len(v) <= 60 else v[:60] + "…"
        print(f"{label}: {k} -> {shown!r}")


def main():
    app = call("GET", "/v1/apps", **{"filter[bundleId]": os.environ["BUNDLE_ID"]})["data"][0]
    app_id = app["id"]
    patch("apps", app_id, app["attributes"], {"contentRightsDeclaration": LISTING["contentRightsDeclaration"]}, "app")

    # A new version number in listing.json starts the next update: create that version once. Only one unsubmitted
    # version can exist, so "renameDraft" names an existing draft to renumber instead.
    def find_version(number):
        return call("GET", f"/v1/apps/{app_id}/appStoreVersions", **{"filter[platform]": "IOS",
                                                                     "filter[versionString]": number})["data"]

    draft = LISTING.get("renameDraft")
    if draft and not find_version(LISTING["versionString"]):
        for version in find_version(draft):
            state = version["attributes"].get("appVersionState")
            if state != "PREPARE_FOR_SUBMISSION":
                raise SystemExit(f"version {draft} is {state}, not a draft")
            patch("appStoreVersions", version["id"], version["attributes"],
                  {"versionString": LISTING["versionString"]}, f"version {draft}")
    if not find_version(LISTING["versionString"]):
        call("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions",
             "attributes": {"platform": "IOS", "versionString": LISTING["versionString"]},
             "relationships": {"app": {"data": {"type": "apps", "id": app_id}}}}})
        print(f"version {LISTING['versionString']}: created")

    # App info: category, age rating, subtitle. Once an update exists there are two app infos: the live one
    # (read-only) and the one being prepared; edit the latter.
    infos = call("GET", f"/v1/apps/{app_id}/appInfos")["data"]
    live = {"READY_FOR_DISTRIBUTION", "READY_FOR_SALE", "REPLACED_WITH_NEW_INFO"}
    info = next((i for i in infos if (i["attributes"].get("state") or i["attributes"].get("appStoreState")) not in live), infos[0])
    category = call("GET", f"/v1/appInfos/{info['id']}/primaryCategory").get("data")
    if (category or {}).get("id") != LISTING["primaryCategory"]:
        call("PATCH", f"/v1/appInfos/{info['id']}", {"data": {"type": "appInfos", "id": info["id"], "relationships": {
            "primaryCategory": {"data": {"type": "appCategories", "id": LISTING["primaryCategory"]}}}}})
        print(f"appInfo: primaryCategory -> {LISTING['primaryCategory']}")
    else:
        print("appInfo: primaryCategory already set")
    age = call("GET", f"/v1/appInfos/{info['id']}/ageRatingDeclaration")["data"]
    wanted_age = {f: "NONE" for f in AGE_STRING_FIELDS} | {f: False for f in AGE_BOOL_FIELDS}
    patch("ageRatingDeclarations", age["id"], age["attributes"], wanted_age, "ageRating")
    # App name, subtitle and privacy policy URL per language; a language in listing.json that App Store Connect
    # does not have yet (en-US in 1.4) is added.
    info_fields = ("name", "subtitle", "privacyPolicyUrl")
    info_locs = {l["attributes"]["locale"]: l for l in call("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations")["data"]}
    for locale, texts in LISTING["localizations"].items():
        wanted = {k: texts[k] for k in info_fields if k in texts}
        if locale in info_locs:
            patch("appInfoLocalizations", info_locs[locale]["id"], info_locs[locale]["attributes"], wanted,
                  f"appInfoLocalization {locale}")
        else:
            call("POST", "/v1/appInfoLocalizations", {"data": {"type": "appInfoLocalizations",
                 "attributes": {"locale": locale, **wanted},
                 "relationships": {"appInfo": {"data": {"type": "appInfos", "id": info["id"]}}}}})
            print(f"appInfoLocalization {locale}: created")

    # The version being prepared: version string, copyright, texts, build, review details.
    versions = call("GET", f"/v1/apps/{app_id}/appStoreVersions", **{"filter[platform]": "IOS",
                                                                      "filter[appStoreState]": "PREPARE_FOR_SUBMISSION"})["data"]
    if not versions:
        # In review (e.g. App Review asked for more information): everything else is locked, but the
        # App Review notes can still be updated, as App Review asks for its answers there too.
        versions = call("GET", f"/v1/apps/{app_id}/appStoreVersions", **{"filter[platform]": "IOS",
                                                                          "filter[versionString]": LISTING["versionString"]})["data"]
        if not versions:
            raise SystemExit(f"No version {LISTING['versionString']}")
        version = versions[0]
        print(f"version {LISTING['versionString']}: {version['attributes'].get('appVersionState') or version['attributes'].get('appStoreState')} "
              "(not editable; updating the App Review notes only)")
        detail = call("GET", f"/v1/appStoreVersions/{version['id']}/appStoreReviewDetail").get("data")
        if not detail:
            raise SystemExit("reviewDetail: not created yet")
        patch("appStoreReviewDetails", detail["id"], detail["attributes"], {"notes": LISTING["review"]["notes"]}, "reviewDetail")
        return
    version = versions[0]
    patch("appStoreVersions", version["id"], version["attributes"],
          {"versionString": LISTING["versionString"], "copyright": LISTING["copyright"]}, "version")
    version_fields = ("description", "keywords", "promotionalText", "whatsNew", "supportUrl", "marketingUrl")
    version_locs = {l["attributes"]["locale"]: l
                    for l in call("GET", f"/v1/appStoreVersions/{version['id']}/appStoreVersionLocalizations")["data"]}
    for locale, texts in LISTING["localizations"].items():
        # whatsNew only exists for updates (App Store Connect rejects it on the first version).
        wanted = {k: texts[k] for k in version_fields if k in texts}
        if locale in version_locs:
            patch("appStoreVersionLocalizations", version_locs[locale]["id"], version_locs[locale]["attributes"], wanted,
                  f"versionLocalization {locale}")
        else:
            call("POST", "/v1/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations",
                 "attributes": {"locale": locale, **wanted},
                 "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": version["id"]}}}}})
            print(f"versionLocalization {locale}: created")

    builds = call("GET", "/v1/builds", **{"filter[app]": app_id, "filter[processingState]": "VALID",
                                          "filter[preReleaseVersion.version]": LISTING["versionString"],
                                          "filter[expired]": "false", "sort": "-uploadedDate", "limit": "1"})["data"]
    current_build = call("GET", f"/v1/appStoreVersions/{version['id']}/build").get("data")
    if builds and (current_build or {}).get("id") != builds[0]["id"]:
        call("PATCH", f"/v1/appStoreVersions/{version['id']}/relationships/build",
             {"data": {"type": "builds", "id": builds[0]["id"]}})
        print(f"version: build -> {builds[0]['attributes']['version']}")
    else:
        print("version: build already set" if builds else "version: no valid build to attach")

    review = LISTING["review"]
    if len(review["notes"]) > 4000:
        raise SystemExit(f"review notes: {len(review['notes'])} characters (App Store Connect allows 4000)")
    detail = call("GET", f"/v1/appStoreVersions/{version['id']}/appStoreReviewDetail").get("data")
    if detail:
        patch("appStoreReviewDetails", detail["id"], detail["attributes"], review, "reviewDetail")
    else:
        # Apple requires the contact's name and phone number to create the review details; only the account
        # holder can enter those, so this waits until they have saved the contact in App Store Connect once.
        print("reviewDetail: not created yet (needs the contact name and phone in App Store Connect); notes are in listing.json")

    # Free app (the only purchase is the Pro In-App Purchase).
    try:
        has_price = bool(call("GET", f"/v1/appPriceSchedules/{app_id}/manualPrices").get("data"))
    except SystemExit:
        has_price = False  # 404 until a price has been set
    if has_price:
        print("price: already set (left as is)")
    else:
        points = call("GET", f"/v1/apps/{app_id}/appPricePoints", **{"filter[territory]": "JPN", "limit": "200"})["data"]
        free = next(p for p in points if float(p["attributes"]["customerPrice"]) == 0)
        call("POST", "/v1/appPriceSchedules", {
            "data": {"type": "appPriceSchedules", "relationships": {
                "app": {"data": {"type": "apps", "id": app_id}},
                "baseTerritory": {"data": {"type": "territories", "id": "JPN"}},
                "manualPrices": {"data": [{"type": "appPrices", "id": "${free}"}]}}},
            "included": [{"type": "appPrices", "id": "${free}", "attributes": {"startDate": None},
                          "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": free["id"]}}}}]})
        print("price: free (base territory JPN)")

    # Availability: only the listed territories, not new ones automatically. "all" with excludeTerritories means
    # every territory but those (1.4: not the EU, whose trader declaration is not made, and not China mainland).
    everywhere = [t["id"] for t in call("GET", "/v1/territories", limit="200")["data"]]
    territories = LISTING["territories"]
    if territories == "all":
        territories = [t for t in everywhere if t not in set(LISTING.get("excludeTerritories", []))]
    try:
        availability = call("GET", f"/v1/apps/{app_id}/appAvailabilityV2")["data"]
    except SystemExit:
        availability = None  # 404 until availability has been set
    if availability:
        changed = []
        path = f"/v2/appAvailabilities/{availability['id']}/territoryAvailabilities"
        query = {"include": "territory", "limit": "200"}
        while path:
            res = call("GET", path, **query)
            for item in res["data"]:
                territory = item["relationships"]["territory"]["data"]["id"]
                wanted = territory in territories
                if item["attributes"].get("available") != wanted:
                    call("PATCH", f"/v1/territoryAvailabilities/{item['id']}", {"data": {
                        "type": "territoryAvailabilities", "id": item["id"], "attributes": {"available": wanted}}})
                    changed.append(f"{territory}{'+' if wanted else '-'}")
            next_url = res.get("links", {}).get("next")
            path, query = (next_url.removeprefix("https://api.appstoreconnect.apple.com"), {}) if next_url else (None, {})
        print(f"availability: {len(territories)} territories" + (f" (changed: {' '.join(changed)})" if changed else " (already set)"))
    else:
        # Apple requires an entry for every territory: available only in the listed ones.
        refs = [{"type": "territoryAvailabilities", "id": f"${{{t}}}"} for t in everywhere]
        call("POST", "/v2/appAvailabilities", {
            "data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": False}, "relationships": {
                "app": {"data": {"type": "apps", "id": app_id}},
                "territoryAvailabilities": {"data": refs}}},
            "included": [{"type": "territoryAvailabilities", "id": r["id"], "attributes": {"available": t in territories},
                          "relationships": {"territory": {"data": {"type": "territories", "id": t}}}}
                         for r, t in zip(refs, everywhere)]})
        print(f"availability: {len(territories)} territories")

    # In-App Purchase: localization and review note.
    iap_cfg = LISTING["inAppPurchase"]
    iap = next(i for i in call("GET", f"/v1/apps/{app_id}/inAppPurchasesV2")["data"]
               if i["attributes"]["productId"] == iap_cfg["productId"])
    patch("inAppPurchases", iap["id"], iap["attributes"], {"reviewNote": iap_cfg["reviewNote"]}, "IAP", version="v2")
    existing = {l["attributes"]["locale"]: l for l in call("GET", f"/v2/inAppPurchases/{iap['id']}/inAppPurchaseLocalizations")["data"]}
    for locale, texts in iap_cfg["localizations"].items():
        if locale in existing:
            try:
                patch("inAppPurchaseLocalizations", existing[locale]["id"], existing[locale]["attributes"], texts, f"IAP localization {locale}")
            except SystemExit as error:
                # App Store Connect refuses API edits to an approved (ACTIVE) localization (HTTP 409 UNMODIFIABLE).
                if "UNMODIFIABLE" not in str(error):
                    raise
                print(f"IAP localization {locale}: left as is (approved; App Store Connect does not allow editing it "
                      f"through the API). Wanted: {texts}")
        else:
            call("POST", "/v1/inAppPurchaseLocalizations", {"data": {"type": "inAppPurchaseLocalizations",
                 "attributes": {"locale": locale, **texts},
                 "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": iap["id"]}}}}})
            print(f"IAP localization {locale}: created")
    try:
        current = {t["id"] for t in call("GET", f"/v1/inAppPurchaseAvailabilities/{iap['id']}/availableTerritories",
                                             limit="200").get("data", [])}
    except SystemExit:
        current = set()  # 404 until availability has been set
    if current != set(territories):
        call("POST", "/v1/inAppPurchaseAvailabilities", {"data": {"type": "inAppPurchaseAvailabilities",
             "attributes": {"availableInNewTerritories": False}, "relationships": {
                 "inAppPurchase": {"data": {"type": "inAppPurchases", "id": iap["id"]}},
                 "availableTerritories": {"data": [{"type": "territories", "id": t} for t in territories]}}}})
        print(f"IAP availability: {len(territories)} territories")
    else:
        print("IAP availability: already set")
    print("IAP state:", call("GET", f"/v2/inAppPurchases/{iap['id']}")["data"]["attributes"]["state"])


if __name__ == "__main__":
    main()
