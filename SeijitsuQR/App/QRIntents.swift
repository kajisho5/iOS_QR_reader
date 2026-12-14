import AppIntents
import UIKit
import UniformTypeIdentifiers

// Shortcuts actions (docs/DESIGN_1.2.md §6, N). They run in the app on the device, without opening it,
// and never save to the history (so an automation that runs often does not fill it).

/// "QRコードを作成": text in, a PNG of the QR code out.
struct CreateQRCodeIntent: AppIntent {
    static let title: LocalizedStringResource = "intent.create.title"
    static let description = IntentDescription("intent.create.description")

    @Parameter(title: "intent.create.text", inputOptions: String.IntentInputOptions(multiline: true))
    var text: String

    init() {}

    init(text: String) {
        self.text = text
    }

    static var parameterSummary: some ParameterSummary {
        Summary("\(\.$text) から QR コードを作成")
    }

    @MainActor
    func perform() async throws -> some IntentResult & ReturnsValue<IntentFile> {
        .result(value: IntentFile(data: try Self.png(for: text), filename: L10n.intentCreateFilename + ".png", type: .png))
    }

    @MainActor
    static func png(for text: String) throws -> Data {
        guard !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { throw QRIntentError.emptyText }
        guard let image = QRCodeRenderer.image(for: text), let data = image.pngData() else { throw QRIntentError.tooLong }
        return data
    }
}

/// "画像のQRコードを読む": an image in, the content of every code in it out.
struct ReadCodesInImageIntent: AppIntent {
    static let title: LocalizedStringResource = "intent.read.title"
    static let description = IntentDescription("intent.read.description")

    @Parameter(title: "intent.read.image")
    var image: IntentFile

    init() {}

    static var parameterSummary: some ParameterSummary {
        Summary("\(\.$image) のコードを読む")
    }

    func perform() async throws -> some IntentResult & ReturnsValue<[String]> {
        guard let picture = UIImage(data: image.data) else { throw QRIntentError.unreadableImage }
        let codes = try await ImageCodeReader.detect(in: picture)
        guard !codes.isEmpty else { throw QRIntentError.noCode }
        return .result(value: codes.map(\.content))
    }
}

enum QRIntentError: Error, CustomLocalizedStringResourceConvertible {
    case emptyText
    case tooLong
    case unreadableImage
    case noCode

    var localizedStringResource: LocalizedStringResource {
        switch self {
        case .emptyText: "intent.error.emptyText"
        case .tooLong: "intent.error.tooLong"
        case .unreadableImage: "intent.error.unreadableImage"
        case .noCode: "intent.error.noCode"
        }
    }
}
