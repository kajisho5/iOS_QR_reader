import Foundation
import SwiftData
import Testing
@testable import SeijitsuQR

/// Rules for history tags (docs/DESIGN_1.5.md §3).
@MainActor
struct TagStoreTests {
    private let container: ModelContainer
    private let store: TagStore

    init() throws {
        container = try HistoryContainer.make(inMemory: true)
        store = TagStore(context: container.mainContext)
    }

    private func record(_ content: String) throws -> ScanRecord {
        try HistoryRecorder(context: container.mainContext).record(
            RecordDraft(content: content, kind: .text, symbology: .qr, source: .camera), isPro: true)
    }

    @Test func addsAtTheEndAndTrimsTheName() throws {
        try store.add("店")
        try store.add("  仕事 ")
        #expect(try store.all().map(\.name) == ["店", "仕事"])
    }

    @Test func sameNameIsNotAddedTwice() throws {
        let first = try store.add("Work")
        #expect(try store.add("work").id == first.id)
        #expect(try store.add("Ｗｏｒｋ").id == first.id)
        #expect(try store.all().count == 1)
    }

    @Test func rejectsUnusableNames() throws {
        #expect(throws: TagStore.TagError.emptyName) { try store.add(" \n") }
        #expect(throws: TagStore.TagError.nameTooLong) { try store.add(String(repeating: "あ", count: TagStore.nameLimit + 1)) }
        try store.add(String(repeating: "あ", count: TagStore.nameLimit))
        #expect(try store.all().count == 1)
    }

    @Test func limitsTheNumberOfTags() throws {
        for index in 0..<TagStore.countLimit { try store.add("tag \(index)") }
        #expect(throws: TagStore.TagError.tooManyTags) { try store.add("one more") }
        // An existing name still works at the limit.
        try store.add("tag 0")
        #expect(try store.all().count == TagStore.countLimit)
    }

    @Test func renames() throws {
        let shop = try store.add("店")
        try store.add("Work")
        #expect(throws: TagStore.TagError.duplicateName) { try store.rename(shop, to: "WORK") }
        #expect(shop.name == "店")
        try store.rename(shop, to: "お店")
        #expect(try store.all().map(\.name) == ["お店", "Work"])
        // Only the case of its own name changes.
        let work = try #require(try store.all().last)
        try store.rename(work, to: "work")
        #expect(work.name == "work")
    }

    @Test func reorders() throws {
        try store.add("a")
        try store.add("b")
        try store.add("c")
        try store.reorder(try store.all().reversed())
        #expect(try store.all().map(\.name) == ["c", "b", "a"])
    }

    @Test func toggleAndTheRecordsTagOrder() throws {
        let shop = try store.add("店")
        let work = try store.add("仕事")
        let item = try record("x")
        try store.toggle(work, on: item)
        try store.toggle(shop, on: item)
        #expect(item.sortedTags.map(\.name) == ["店", "仕事"])
        #expect(shop.recordCount == 1)
        #expect(item.entry.tags.map(\.name) == ["店", "仕事"])
        try store.toggle(shop, on: item)
        #expect(item.sortedTags.map(\.name) == ["仕事"])
        #expect(shop.recordCount == 0)
    }

    @Test func deletingATagKeepsTheHistory() throws {
        let shop = try store.add("店")
        let item = try record("x")
        try store.toggle(shop, on: item)
        try store.delete(shop)
        #expect(try container.mainContext.fetchCount(FetchDescriptor<ScanRecord>()) == 1)
        #expect(item.sortedTags.isEmpty)
        #expect(try store.all().isEmpty)
    }

    @Test func deletingARecordKeepsTheTag() throws {
        let shop = try store.add("店")
        let item = try record("x")
        let other = try record("y")
        try store.toggle(shop, on: item)
        try store.toggle(shop, on: other)
        container.mainContext.delete(item)
        try container.mainContext.save()
        #expect(try store.all().map(\.name) == ["店"])
        #expect(shop.recordCount == 1)
    }
}

/// Filtering, searching and exporting by tag.
struct HistoryTagSearchTests {
    private let shop = HistoryEntry.Tag(id: UUID(), name: "店")
    private let work = HistoryEntry.Tag(id: UUID(), name: "仕事")

    private func entry(tags: [HistoryEntry.Tag], favorite: Bool = false) -> HistoryEntry {
        HistoryEntry(content: "https://example.com", kind: .url, symbology: .qr, source: .camera,
                     createdAt: Date(timeIntervalSince1970: 0), isFavorite: favorite, tags: tags)
    }

    @Test func filtersByTagTogetherWithTheOtherFilters() {
        let query = HistoryQuery(tagID: shop.id)
        #expect(query.isFiltering)
        #expect(query.matches(entry(tags: [work, shop]), kindTitle: "URL", dateTexts: []))
        #expect(!query.matches(entry(tags: [work]), kindTitle: "URL", dateTexts: []))
        #expect(!query.matches(entry(tags: []), kindTitle: "URL", dateTexts: []))
        let favorites = HistoryQuery(favoritesOnly: true, tagID: shop.id)
        #expect(!favorites.matches(entry(tags: [shop]), kindTitle: "URL", dateTexts: []))
        #expect(favorites.matches(entry(tags: [shop], favorite: true), kindTitle: "URL", dateTexts: []))
        #expect(!HistoryQuery(kind: .wifi, tagID: shop.id).matches(entry(tags: [shop]), kindTitle: "URL", dateTexts: []))
    }

    @Test func textMatchesTagNames() {
        #expect(HistoryQuery(text: "仕事").matches(entry(tags: [shop, work]), kindTitle: "URL", dateTexts: []))
        #expect(!HistoryQuery(text: "旅行").matches(entry(tags: [shop, work]), kindTitle: "URL", dateTexts: []))
    }

    @Test func csvJoinsTagsInTheLastColumn() {
        let exporter = CSVExporter(
            labels: .init(headers: ["h"], kindTitle: { $0.rawValue }, symbologyTitle: { $0.rawValue },
                          sourceTitle: { $0.rawValue }, favoriteYes: "yes", favoriteNo: "no"),
            timeZone: TimeZone(identifier: "UTC")!
        )
        let line = exporter.makeCSV([entry(tags: [shop, work])]).split(separator: "\r\n")[1]
        #expect(line == "1970-01-01 00:00:00,url,https://example.com,qr,camera,no,,店;仕事")
    }
}
