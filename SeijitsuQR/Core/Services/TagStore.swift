import Foundation
import SwiftData

/// Creates, renames, orders, deletes and assigns history tags (docs/DESIGN_1.5.md §3).
@MainActor
struct TagStore {
    static let nameLimit = 20
    static let countLimit = 30

    enum TagError: Error, Equatable {
        case emptyName
        case nameTooLong
        case duplicateName
        case tooManyTags
    }

    let context: ModelContext

    func all() throws -> [HistoryTag] {
        try context.fetch(FetchDescriptor<HistoryTag>(sortBy: [SortDescriptor(\.sortOrder)]))
    }

    /// Adds a tag at the end. A name that already exists returns the existing tag instead of a second one.
    @discardableResult
    func add(_ rawName: String) throws -> HistoryTag {
        let name = try Self.validated(rawName)
        let tags = try all()
        if let existing = tags.first(where: { Self.key($0.name) == Self.key(name) }) { return existing }
        guard tags.count < Self.countLimit else { throw TagError.tooManyTags }
        let tag = HistoryTag(name: name, sortOrder: (tags.last?.sortOrder ?? -1) + 1)
        context.insert(tag)
        try context.save()
        return tag
    }

    func rename(_ tag: HistoryTag, to rawName: String) throws {
        let name = try Self.validated(rawName)
        guard name != tag.name else { return }
        let isTaken = try all().contains { $0.id != tag.id && Self.key($0.name) == Self.key(name) }
        guard !isTaken else { throw TagError.duplicateName }
        tag.name = name
        try context.save()
    }

    /// Saves the order of `tags` as shown on screen.
    func reorder(_ tags: [HistoryTag]) throws {
        for (index, tag) in tags.enumerated() where tag.sortOrder != index {
            tag.sortOrder = index
        }
        try context.save()
    }

    /// Deletes the tag only; its history records stay.
    func delete(_ tag: HistoryTag) throws {
        context.delete(tag)
        try context.save()
    }

    func toggle(_ tag: HistoryTag, on record: ScanRecord) throws {
        if let index = record.tags.firstIndex(where: { $0.id == tag.id }) {
            record.tags.remove(at: index)
        } else {
            record.tags.append(tag)
        }
        try context.save()
    }

    static func validated(_ rawName: String) throws -> String {
        let name = rawName.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !name.isEmpty else { throw TagError.emptyName }
        guard name.count <= nameLimit else { throw TagError.nameTooLong }
        return name
    }

    /// Names that differ only in case or in full/half width are the same tag.
    static func key(_ name: String) -> String {
        name.folding(options: [.caseInsensitive, .widthInsensitive], locale: nil)
    }
}

extension TagStore.TagError {
    /// nil for an empty name: the Add button is simply disabled.
    @MainActor
    var message: String? {
        switch self {
        case .emptyName: nil
        case .nameTooLong: L10n.tagsErrorTooLong(TagStore.nameLimit)
        case .duplicateName: L10n.tagsErrorDuplicate
        case .tooManyTags: L10n.tagsErrorTooMany(TagStore.countLimit)
        }
    }
}
