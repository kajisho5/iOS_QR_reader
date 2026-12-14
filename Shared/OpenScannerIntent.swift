import AppIntents

/// Opens the app on the scan tab (docs/DESIGN_1.1.md §3, D). Shared by the app and the widget extension:
/// the control in the extension names this intent, and iOS runs it in the app because it is an OpenIntent.
struct OpenScannerIntent: OpenIntent {
    static let title: LocalizedStringResource = "intent.scan.title"
    static let description = IntentDescription("intent.scan.description")

    @Parameter(title: "intent.scan.target")
    var target: AppScreen

    init() {}

    init(target: AppScreen) {
        self.target = target
    }

    @MainActor
    func perform() async throws -> some IntentResult {
        #if !WIDGET_EXTENSION
        AppRouter.shared.open(target.tab)
        #endif
        return .result()
    }
}

/// The screens the app can be opened on from outside (today only the scanner).
enum AppScreen: String, AppEnum {
    case scanner

    static let typeDisplayRepresentation: TypeDisplayRepresentation = "intent.screen.type"
    static let caseDisplayRepresentations: [AppScreen: DisplayRepresentation] = [.scanner: "intent.screen.scanner"]
}

#if !WIDGET_EXTENSION
extension AppScreen {
    var tab: AppTab {
        switch self {
        case .scanner: .scan
        }
    }
}
#endif
