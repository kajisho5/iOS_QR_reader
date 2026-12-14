import Foundation

/// Values to replace before release. Listed in README ("差し替えが必要な定数").
enum AppConstants {
    /// Non-consumable in-app purchase registered in App Store Connect.
    static let proProductID = "com.seventhwell.seijitsuqr.pro"
    static let siteURL = "https://seijitsuqr.kajisho5.workers.dev"

    /// The site's pages in the language the app is shown in: Japanese at the root, English under /en/
    /// (docs/DESIGN_1.4.md §5).
    static var privacyPolicyURL: URL { page("privacy") }
    static var termsOfUseURL: URL { page("terms") }

    static func page(_ name: String, language: String? = Bundle.main.preferredLocalizations.first) -> URL {
        let prefix = language == "ja" ? "" : "/en"
        // Built from a fixed, valid base and a page name from this file, so it cannot fail at runtime.
        return URL(string: "\(siteURL)\(prefix)/\(name)/")!
    }
}
