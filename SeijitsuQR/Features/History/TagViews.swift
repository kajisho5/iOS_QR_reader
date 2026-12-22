import SwiftData
import SwiftUI

// History tags (docs/DESIGN_1.5.md §3, docs/design/30_history_tags.svg).

/// The second filter row: tags scroll, the edit button stays at the trailing edge. Shown only when there are tags.
struct TagFilterBar: View {
    let tags: [HistoryTag]
    @Binding var query: HistoryQuery
    let onEdit: () -> Void

    var body: some View {
        HStack(spacing: 8) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(tags) { tag in
                        FilterChip(title: tag.name, systemImage: "tag", isOn: query.tagID == tag.id) {
                            query.tagID = query.tagID == tag.id ? nil : tag.id
                        }
                    }
                }
                .padding(.leading, 16)
            }
            .accessibilityLabel(L10n.tagsFilterLabel)
            Button(action: onEdit) {
                Image(systemName: "pencil")
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(AppColor.accentOnSoft)
                    .frame(width: 36, height: 36)
                    .background(AppColor.accentSoft, in: Circle())
                    .frame(minWidth: 44, minHeight: 44)
                    .contentShape(Rectangle())
                    .contentShape(.hoverEffect, Circle())
                    .hoverEffect(.highlight)
            }
            .buttonStyle(.plain)
            .accessibilityLabel(L10n.tagsEditTitle)
            .padding(.trailing, 12)
        }
    }
}

/// One tag as a small capsule (history rows) or a larger one (detail).
struct TagLabel: View {
    let name: String
    var isLarge = false

    var body: some View {
        HStack(spacing: isLarge ? 6 : 4) {
            Image(systemName: "tag")
                .accessibilityHidden(true)
            Text(name)
                .lineLimit(1)
        }
        .font(isLarge ? .subheadline.weight(.semibold) : .caption.weight(.semibold))
        .foregroundStyle(AppColor.accentOnSoft)
        .padding(.horizontal, isLarge ? 14 : 8)
        .padding(.vertical, isLarge ? 0 : 3)
        .frame(minHeight: isLarge ? 36 : nil)
        .background(AppColor.accentSoft, in: Capsule())
    }
}

/// Tags of a history row on one line; those that do not fit are counted ("+2"). Large text sizes wrap instead.
struct TagLine: View {
    let names: [String]
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        Group {
            if dynamicTypeSize.isAccessibilitySize {
                FlowLayout(spacing: 6) {
                    ForEach(names, id: \.self) { TagLabel(name: $0) }
                }
            } else {
                ViewThatFits(in: .horizontal) {
                    ForEach(Array((1...max(1, min(names.count, 4))).reversed()), id: \.self) { count in
                        line(showing: count)
                            .fixedSize(horizontal: true, vertical: false)
                    }
                    // Even one tag is wider than the row: let its name be cut off.
                    line(showing: 1)
                }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(L10n.tagsA11y(names.formatted(.list(type: .and))))
    }

    private func line(showing count: Int) -> some View {
        HStack(spacing: 6) {
            ForEach(names.prefix(count), id: \.self) { TagLabel(name: $0) }
            if names.count > count {
                Text(verbatim: "+\(names.count - count)")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.secondary)
            }
        }
    }
}

/// Lays views out left to right and wraps to the next line when the width runs out.
struct FlowLayout: Layout {
    var spacing: CGFloat = 8

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        arrange(width: proposal.width ?? .infinity, subviews: subviews).size
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let frames = arrange(width: bounds.width, subviews: subviews).frames
        for (subview, frame) in zip(subviews, frames) {
            subview.place(at: CGPoint(x: bounds.minX + frame.minX, y: bounds.minY + frame.minY), proposal: ProposedViewSize(frame.size))
        }
    }

    private func arrange(width: CGFloat, subviews: Subviews) -> (size: CGSize, frames: [CGRect]) {
        var frames: [CGRect] = []
        var x: CGFloat = 0, y: CGFloat = 0, lineHeight: CGFloat = 0, usedWidth: CGFloat = 0
        for subview in subviews {
            var size = subview.sizeThatFits(.unspecified)
            if size.width > width { size = subview.sizeThatFits(ProposedViewSize(width: width, height: nil)) }
            if x > 0, x + size.width > width {
                x = 0
                y += lineHeight + spacing
                lineHeight = 0
            }
            frames.append(CGRect(origin: CGPoint(x: x, y: y), size: size))
            x += size.width + spacing
            lineHeight = max(lineHeight, size.height)
            usedWidth = max(usedWidth, x - spacing)
        }
        return (CGSize(width: usedWidth, height: y + lineHeight), frames)
    }
}

/// The "タグ" section of the history detail (R3).
struct RecordTagsSection: View {
    let record: ScanRecord
    @State private var isPicking = false

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(L10n.tagsTitle)
                .font(.footnote.weight(.semibold))
                .foregroundStyle(.secondary)
                .accessibilityAddTraits(.isHeader)
            FlowLayout(spacing: 8) {
                ForEach(record.sortedTags) { tag in
                    TagLabel(name: tag.name, isLarge: true)
                        .accessibilityElement(children: .combine)
                }
                Button { isPicking = true } label: {
                    Label(L10n.tagsPickTitle, systemImage: "plus")
                        .font(.subheadline.weight(.semibold))
                        .padding(.horizontal, 14)
                        .frame(minHeight: 36)
                        .background(Color(.secondarySystemGroupedBackground), in: Capsule())
                        .overlay { Capsule().strokeBorder(Color(.separator)) }
                        .contentShape(Capsule())
                        .contentShape(.hoverEffect, Capsule())
                        .hoverEffect(.highlight)
                }
                .buttonStyle(.plain)
                .foregroundStyle(Color.accentColor)
            }
        }
        .sheet(isPresented: $isPicking) {
            TagPickerView(record: record)
        }
    }
}

/// Puts tags on one record and creates new ones (R4). Every change is saved right away.
struct TagPickerView: View {
    let record: ScanRecord

    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \HistoryTag.sortOrder) private var tags: [HistoryTag]

    var body: some View {
        NavigationStack {
            List {
                if !tags.isEmpty {
                    let selected = Set(record.sortedTags.map(\.id))
                    Section {
                        ForEach(tags) { tag in
                            let isOn = selected.contains(tag.id)
                            Button {
                                try? TagStore(context: modelContext).toggle(tag, on: record)
                            } label: {
                                HStack(spacing: 12) {
                                    Image(systemName: "tag")
                                        .foregroundStyle(Color.accentColor)
                                        .accessibilityHidden(true)
                                    Text(tag.name)
                                        .foregroundStyle(Color.primary)
                                    Spacer(minLength: 0)
                                    if isOn {
                                        Image(systemName: "checkmark")
                                            .fontWeight(.semibold)
                                            .foregroundStyle(Color.accentColor)
                                            .accessibilityHidden(true)
                                    }
                                }
                                .contentShape(Rectangle())
                            }
                            .accessibilityAddTraits(isOn ? .isSelected : [])
                        }
                    }
                }
                NewTagSection { name in
                    let store = TagStore(context: modelContext)
                    let tag = try store.add(name)
                    if !record.sortedTags.contains(where: { $0.id == tag.id }) {
                        try store.toggle(tag, on: record)
                    }
                }
            }
            .navigationTitle(L10n.tagsPickTitle)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { TagSheetDoneButton { dismiss() } }
        }
        .presentationDetents([.medium, .large])
    }
}

/// Renames, reorders, deletes and adds tags (R5).
struct TagEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \HistoryTag.sortOrder) private var tags: [HistoryTag]

    @State private var tagToDelete: HistoryTag?

    var body: some View {
        NavigationStack {
            List {
                if !tags.isEmpty {
                    Section {
                        ForEach(tags) { tag in
                            TagEditorRow(tag: tag)
                        }
                        .onDelete { offsets in
                            tagToDelete = offsets.first.map { tags[$0] }
                        }
                        .onMove { source, destination in
                            var ordered = tags
                            ordered.move(fromOffsets: source, toOffset: destination)
                            try? TagStore(context: modelContext).reorder(ordered)
                        }
                    }
                }
                NewTagSection { name in
                    let store = TagStore(context: modelContext)
                    let key = TagStore.key(try TagStore.validated(name))
                    guard try !store.all().contains(where: { TagStore.key($0.name) == key }) else { throw TagStore.TagError.duplicateName }
                    try store.add(name)
                }
            }
            .environment(\.editMode, .constant(.active))
            .navigationTitle(L10n.tagsEditTitle)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { TagSheetDoneButton { dismiss() } }
            .alert(L10n.tagsDeleteTitle(tagToDelete?.name ?? ""), isPresented: isConfirmingDelete, presenting: tagToDelete) { tag in
                Button(L10n.commonCancel, role: .cancel) {}
                Button(L10n.historyDelete, role: .destructive) {
                    try? TagStore(context: modelContext).delete(tag)
                }
            } message: { _ in
                Text(L10n.tagsDeleteMessage)
            }
        }
    }

    private var isConfirmingDelete: Binding<Bool> {
        Binding { tagToDelete != nil } set: { if !$0 { tagToDelete = nil } }
    }
}

/// One tag in the editor. The name is saved when editing ends; an unusable name goes back to the old one.
private struct TagEditorRow: View {
    let tag: HistoryTag

    @Environment(\.modelContext) private var modelContext
    @State private var name: String
    @State private var message: String?
    @FocusState private var isFocused: Bool

    init(tag: HistoryTag) {
        self.tag = tag
        _name = State(initialValue: tag.name)
    }

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                TextField(L10n.tagsNameLabel, text: $name)
                    .focused($isFocused)
                    .submitLabel(.done)
                if let message {
                    Text(message)
                        .font(.caption)
                        .foregroundStyle(.red)
                } else {
                    Text(L10n.tagsCount(tag.recordCount))
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
            Button { isFocused = true } label: {
                Image(systemName: "pencil")
                    .foregroundStyle(Color.accentColor)
                    .frame(minWidth: 44, minHeight: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.borderless)
            .accessibilityLabel(L10n.tagsRenameA11y(name))
        }
        .onChange(of: isFocused) { _, focused in
            if focused { message = nil } else { commit() }
        }
        .onDisappear(perform: commit)
    }

    private func commit() {
        guard tag.isStored, name != tag.name else { return }
        do {
            try TagStore(context: modelContext).rename(tag, to: name)
        } catch {
            message = (error as? TagStore.TagError)?.message
        }
        name = tag.name
    }
}

/// The "新しいタグ" field with its Add button.
private struct NewTagSection: View {
    /// Throws `TagStore.TagError` when the name cannot be used.
    let onAdd: (String) throws -> Void

    @State private var name = ""
    @State private var message: String?

    var body: some View {
        Section {
            HStack(spacing: 12) {
                TextField(L10n.tagsNewTitle, text: $name, prompt: Text(L10n.tagsNewPrompt))
                    .submitLabel(.done)
                    // Return that only confirms a Japanese conversion does not submit.
                    .onSubmit(add)
                    .onChange(of: name) { _, text in
                        // Typing is never cut short: that would break a conversion in progress.
                        if !text.isEmpty { message = isTooLong ? TagStore.TagError.nameTooLong.message : nil }
                    }
                Button(L10n.tagsNewAdd, action: add)
                    .buttonStyle(.borderless)
                    .fontWeight(.semibold)
                    .disabled(trimmed.isEmpty || isTooLong)
            }
        } header: {
            Text(L10n.tagsNewTitle)
        } footer: {
            if let message {
                Text(message).foregroundStyle(.red)
            } else {
                Text(L10n.tagsNewFooter(TagStore.nameLimit, TagStore.countLimit))
            }
        }
    }

    private var trimmed: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var isTooLong: Bool { trimmed.count > TagStore.nameLimit }

    private func add() {
        guard !trimmed.isEmpty, !isTooLong else { return }
        do {
            try onAdd(trimmed)
            name = ""
            message = nil
        } catch {
            message = (error as? TagStore.TagError)?.message
        }
    }
}

private struct TagSheetDoneButton: ToolbarContent {
    let action: () -> Void

    var body: some ToolbarContent {
        ToolbarItem(placement: .confirmationAction) {
            Button(action: action) {
                Label(L10n.commonDone, systemImage: "checkmark")
            }
            .keyboardShortcut(.cancelAction)
        }
    }
}
