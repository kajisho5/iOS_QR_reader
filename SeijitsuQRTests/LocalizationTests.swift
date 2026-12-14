import Foundation
import Testing
@testable import SeijitsuQR

/// Every catalog key must resolve in each of the app's languages (no raw keys on screen), and devices in a
/// language the app lacks get English (docs/DESIGN_1.4.md §3).
struct LocalizationTests {
    @Test(arguments: L10n.allKeys)
    func keyResolves(_ key: String) {
        let value = Bundle.main.localizedString(forKey: key, value: nil, table: "Localizable")
        #expect(value != key, "missing translation for \(key)")
        #expect(!value.isEmpty)
    }

    @Test(arguments: ["ja", "en"])
    func everyKeyIsTranslated(_ language: String) throws {
        let bundle = try Self.bundle(language)
        let missing = L10n.allKeys.filter { bundle.localizedString(forKey: $0, value: "\u{1}", table: "Localizable") == "\u{1}" }
        #expect(missing.isEmpty, "\(language) lacks \(missing)")
    }

    @Test func eachLanguageHasItsOwnText() throws {
        #expect(try Self.bundle("ja").localizedString(forKey: "tab.scan", value: nil, table: "Localizable") == "スキャン")
        #expect(try Self.bundle("en").localizedString(forKey: "tab.scan", value: nil, table: "Localizable") == "Scan")
        #expect(try Self.bundle("en").localizedString(forKey: "CFBundleDisplayName", value: nil, table: "InfoPlist") == "Honest QR")
        #expect(try Self.bundle("ja").localizedString(forKey: "CFBundleDisplayName", value: nil, table: "InfoPlist") == "誠実QRリーダー")
        #expect(try Self.bundle("en").localizedString(forKey: "${applicationName}でスキャン", value: nil, table: "AppShortcuts")
            == "Scan with ${applicationName}")
    }

    @Test func otherLanguagesFallBackToEnglish() {
        #expect(Bundle.main.developmentLocalization == "en")
        #expect(Bundle.preferredLocalizations(from: Bundle.main.localizations, forPreferences: ["fr-FR"]).first == "en")
        #expect(Bundle.preferredLocalizations(from: Bundle.main.localizations, forPreferences: ["ja-JP", "en-US"]).first == "ja")
    }

    @Test func formattedStringsInsertArguments() {
        #expect(L10n.scanDetectedAnnouncement("URL").contains("URL"))
    }

    private static func bundle(_ language: String) throws -> Bundle {
        let path = try #require(Bundle.main.path(forResource: language, ofType: "lproj"), "no \(language).lproj in the app")
        return try #require(Bundle(path: path))
    }
}

struct SiteLinkTests {
    @Test func linksFollowTheAppLanguage() {
        #expect(AppConstants.page("privacy", language: "ja").absoluteString == "https://seijitsuqr.kajisho5.workers.dev/privacy/")
        #expect(AppConstants.page("terms", language: "en").absoluteString == "https://seijitsuqr.kajisho5.workers.dev/en/terms/")
        #expect(AppConstants.page("privacy", language: nil).absoluteString == "https://seijitsuqr.kajisho5.workers.dev/en/privacy/")
    }
}
