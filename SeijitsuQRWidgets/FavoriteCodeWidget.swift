import AppIntents
import SwiftUI
import UIKit
import WidgetKit

// The home screen widget (docs/DESIGN_1.1.md §4, B; docs/design/17_widget.svg): one favorite code, drawn again
// from its content. Pro only; without Pro it explains itself and opens the purchase screen.

/// A favorite the widget can show, as listed in the widget's edit screen.
struct FavoriteEntity: AppEntity {
    let id: UUID
    let title: String
    let kindTitle: String

    static let typeDisplayRepresentation: TypeDisplayRepresentation = "widget.favorite.type"
    static let defaultQuery = FavoriteQuery()

    var displayRepresentation: DisplayRepresentation {
        DisplayRepresentation(title: "\(title)", subtitle: "\(kindTitle)")
    }

    init(_ favorite: WidgetSnapshot.Favorite) {
        id = favorite.id
        title = favorite.title
        kindTitle = favorite.kindTitle
    }
}

struct FavoriteQuery: EntityQuery {
    func entities(for identifiers: [UUID]) async throws -> [FavoriteEntity] {
        favorites().filter { identifiers.contains($0.id) }.map(FavoriteEntity.init)
    }

    func suggestedEntities() async throws -> [FavoriteEntity] {
        favorites().map(FavoriteEntity.init)
    }

    private func favorites() -> [WidgetSnapshot.Favorite] {
        WidgetSnapshot.load()?.favorites ?? []
    }
}

struct SelectFavoriteIntent: WidgetConfigurationIntent {
    static let title: LocalizedStringResource = "widget.select.title"
    static let description = IntentDescription("widget.select.description")

    @Parameter(title: "widget.select.favorite")
    var favorite: FavoriteEntity?

    init() {}
}

struct FavoriteCodeEntry: TimelineEntry {
    let date: Date
    let isPro: Bool
    let favorite: WidgetSnapshot.Favorite?
    /// No favorite exists yet (as opposed to none chosen).
    let hasFavorites: Bool
}

struct FavoriteCodeProvider: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> FavoriteCodeEntry {
        FavoriteCodeEntry(date: .now, isPro: true, favorite: Self.sample, hasFavorites: true)
    }

    func snapshot(for configuration: SelectFavoriteIntent, in context: Context) async -> FavoriteCodeEntry {
        context.isPreview ? placeholder(in: context) : entry(for: configuration)
    }

    func timeline(for configuration: SelectFavoriteIntent, in context: Context) async -> Timeline<FavoriteCodeEntry> {
        // Nothing changes with time; the app reloads the widget when the favorites or Pro change.
        Timeline(entries: [entry(for: configuration)], policy: .never)
    }

    private func entry(for configuration: SelectFavoriteIntent) -> FavoriteCodeEntry {
        let snapshot = WidgetSnapshot.load()
        let favorites = snapshot?.favorites ?? []
        let chosen = configuration.favorite.flatMap { entity in favorites.first { $0.id == entity.id } }
        return FavoriteCodeEntry(date: .now, isPro: snapshot?.isPro ?? false, favorite: chosen ?? favorites.first, hasFavorites: !favorites.isEmpty)
    }

    static let sample = WidgetSnapshot.Favorite(id: UUID(), title: String(localized: "widget.sample.title"), kindTitle: "Wi-Fi", symbologyRaw: "qr", content: "WIFI:T:WPA;S:Sample;P:sample;;")
}

struct FavoriteCodeWidget: Widget {
    static let kind = "com.seventhwell.seijitsuqr.widget.favorite"

    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: Self.kind, intent: SelectFavoriteIntent.self, provider: FavoriteCodeProvider()) { entry in
            FavoriteCodeView(entry: entry)
                .containerBackground(Color.white, for: .widget)
        }
        .configurationDisplayName("widget.favorite.name")
        .description("widget.favorite.description")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct FavoriteCodeView: View {
    let entry: FavoriteCodeEntry
    @Environment(\.widgetFamily) private var family

    private static let ink = Color(red: 0.11, green: 0.11, blue: 0.12)
    private static let secondary = Color(red: 0.42, green: 0.42, blue: 0.44)
    private static let accent = Color(red: 0.055, green: 0.486, blue: 0.4)

    var body: some View {
        Group {
            if !entry.isPro {
                message(title: "widget.pro.title", detail: "widget.pro.detail")
                    .widgetURL(URL(string: "seijitsuqr://pro"))
            } else if let favorite = entry.favorite {
                code(favorite)
                    .widgetURL(URL(string: "seijitsuqr://open"))
            } else {
                message(title: entry.hasFavorites ? "widget.choose.title" : "widget.none.title",
                        detail: entry.hasFavorites ? "widget.choose.detail" : "widget.none.detail")
                    .widgetURL(URL(string: "seijitsuqr://open"))
            }
        }
        .environment(\.colorScheme, .light)
    }

    @ViewBuilder
    private func code(_ favorite: WidgetSnapshot.Favorite) -> some View {
        let symbology = favorite.symbologyRaw.flatMap(CodeSymbology.init(rawValue:)) ?? .qr
        let image = CodeImageRenderer.image(for: favorite.content, symbology: symbology, targetWidth: 400)
        if family == .systemMedium {
            HStack(spacing: 14) {
                codeImage(image)
                VStack(alignment: .leading, spacing: 4) {
                    Text(favorite.kindTitle)
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(Self.secondary)
                    Text(favorite.title)
                        .font(.headline)
                        .foregroundStyle(Self.ink)
                        .lineLimit(2)
                    Spacer(minLength: 0)
                    Text("app.name")
                        .font(.caption2.weight(.semibold))
                        .foregroundStyle(Self.accent)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        } else {
            VStack(spacing: 6) {
                codeImage(image)
                Text(favorite.title)
                    .font(.caption.weight(.bold))
                    .foregroundStyle(Self.ink)
                    .lineLimit(1)
            }
        }
    }

    @ViewBuilder
    private func codeImage(_ image: UIImage?) -> some View {
        if let image {
            if #available(iOS 18.0, *) {
                // On a tinted home screen, keep the code black on white so scanners can still read it.
                Image(uiImage: image).interpolation(.none).resizable().widgetAccentedRenderingMode(.fullColor)
                    .scaledToFit()
                    .accessibilityLabel(Text("widget.code.a11y"))
            } else {
                Image(uiImage: image).interpolation(.none).resizable()
                    .scaledToFit()
                    .accessibilityLabel(Text("widget.code.a11y"))
            }
        } else {
            Image(systemName: "qrcode")
                .font(.largeTitle)
                .foregroundStyle(Self.secondary)
        }
    }

    private func message(title: LocalizedStringKey, detail: LocalizedStringKey) -> some View {
        VStack(spacing: 8) {
            Image(systemName: "qrcode")
                .font(.title)
                .foregroundStyle(.white)
                .frame(width: 44, height: 44)
                .background(Self.accent, in: RoundedRectangle(cornerRadius: 11, style: .continuous))
            Text(title)
                .font(.footnote.weight(.bold))
                .foregroundStyle(Self.accent)
                .multilineTextAlignment(.center)
            Text(detail)
                .font(.caption2)
                .foregroundStyle(Self.secondary)
                .multilineTextAlignment(.center)
        }
    }
}
