import SwiftData
import SwiftUI
import UIKit

/// Input form for one kind of QR code. The code is generated, and saved to history,
/// only when the user taps "QRコードを作成" (not on every keystroke).
/// The button is pinned to the bottom of the form, so the software keyboard never hides it.
struct CreateFormView: View {
    let kind: CreateKind

    @Environment(AppSettings.self) private var settings
    @Environment(\.modelContext) private var modelContext
    @Environment(\.isProUnlocked) private var isPro
    @Environment(\.requestPro) private var requestPro
    @Environment(\.horizontalSizeClass) private var horizontalSizeClass
    @Environment(\.openURL) private var openURL

    @State private var form = FormState()
    @State private var generated: GeneratedCode?
    @State private var errorMessage: String?
    @State private var isSavingPhoto = false
    @State private var savedToPhotos = false
    @State private var photoAlert: PhotoAlert?
    @State private var foreground = QRColor.black
    @State private var background = QRColor.white
    @State private var location: CurrentLocation?
    @State private var isLocating = false
    @State private var isLocationDeniedAlertPresented = false
    @FocusState private var focus: Field?

    /// Text fields in the order the return key moves through them.
    private enum Field: Hashable {
        case text, url
        case ssid, password
        case familyName, givenName, organization, jobTitle, phone, email, contactURL, address, note
        case eventTitle, location, notes
        case mailTo, subject, body
        case phoneNumber
        case smsTo, smsBody
        case latitude, longitude, placeName
    }

    private static let previewID = "preview"
    /// The preview column is 400pt; the form beside it needs at least 280pt to stay readable.
    private static let sidePreviewMinWidth: CGFloat = 680

    @State private var width: CGFloat = 0

    /// Form | preview side by side only when both fit (regular width alone is not enough: the iPhone Duo inner
    /// display and an 11-inch iPad in portrait leave too little room next to the sidebar). Otherwise stacked.
    private var showsSidePreview: Bool {
        horizontalSizeClass == .regular && width >= Self.sidePreviewMinWidth
    }

    var body: some View {
        Group {
            if showsSidePreview {
                HStack(alignment: .top, spacing: 0) {
                    inputForm
                    Divider()
                    ScrollView {
                        preview.padding(20)
                    }
                    .frame(width: 400)
                    .background(Color(.systemGroupedBackground))
                }
            } else {
                inputForm
            }
        }
        // Reaches under the status bar and home indicator, which the side-by-side layout otherwise leaves white.
        .background { Color(.systemGroupedBackground).ignoresSafeArea() }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        .navigationTitle(kind.title)
        .navigationBarTitleDisplayMode(.inline)
        .onChange(of: form) {
            generated = nil
            errorMessage = nil
            savedToPhotos = false
        }
        .alert(photoAlert?.title ?? "", isPresented: isPhotoAlertPresented, presenting: photoAlert) { alert in
            Button(L10n.commonCancel, role: .cancel) {}
            if alert == .denied {
                Button(L10n.commonOpenSettings) {
                    if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
                }
            }
        } message: { alert in
            Text(alert.message)
        }
        .alert(L10n.createGeoDeniedTitle, isPresented: $isLocationDeniedAlertPresented) {
            Button(L10n.commonCancel, role: .cancel) {}
            Button(L10n.commonOpenSettings) {
                if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
            }
        } message: {
            Text(L10n.createGeoDeniedMessage)
        }
    }

    // MARK: Form

    private var inputForm: some View {
        ScrollViewReader { proxy in
            Form {
                Section(L10n.createSectionInput) {
                    fields
                }
                if !showsSidePreview, generated != nil {
                    Section(L10n.createSectionPreview) {
                        preview
                            .listRowInsets(EdgeInsets(top: 16, leading: 16, bottom: 16, trailing: 16))
                    }
                    .id(Self.previewID)
                }
            }
            .scrollDismissesKeyboard(.interactively)
            .safeAreaInset(edge: .bottom) {
                generateBar
            }
            .onChange(of: generated) { _, code in
                guard code != nil, !showsSidePreview else { return }
                withAnimation { proxy.scrollTo(Self.previewID, anchor: .top) }
            }
        }
    }

    /// Sits directly above the keyboard while it is shown.
    private var generateBar: some View {
        VStack(spacing: 8) {
            if let errorMessage {
                Label(errorMessage, systemImage: "exclamationmark.circle")
                    .font(.footnote)
                    .foregroundStyle(.red)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            // Regular width (iPad, iPhone Duo inner display): sized to its label at the trailing edge,
            // so it never spans the fold (Apple's iPhone Duo guidance for custom bottom buttons).
            Button(action: generate) {
                Label(L10n.createGenerate, systemImage: "qrcode")
            }
            .buttonStyle(PrimaryButtonStyle(fillsWidth: horizontalSizeClass != .regular))
            .keyboardShortcut(.return, modifiers: .command)
            .frame(maxWidth: .infinity, alignment: .trailing)
        }
        .padding(.horizontal, 16)
        .padding(.top, 12)
        .padding(.bottom, 8)
        .background {
            Color(.systemGroupedBackground).ignoresSafeArea(edges: .horizontal)
        }
        // In the VStack the line stays horizontal; directly inside the side-by-side HStack a Divider turns vertical.
        .overlay(alignment: .top) { VStack(spacing: 0) { Divider() } }
    }

    @ViewBuilder
    private var fields: some View {
        switch kind {
        case .text:
            LabeledField(L10n.createFieldText, onPaste: { form.text = $0 }) {
                TextField(L10n.createFieldText, text: $form.text, prompt: Text(L10n.createFieldTextPrompt), axis: .vertical)
                    .lineLimit(3...10)
                    .focused($focus, equals: .text)
            }
        case .url:
            LabeledField(L10n.createFieldUrl, onPaste: { form.url = $0.trimmingCharacters(in: .whitespacesAndNewlines) }) {
                TextField(L10n.createFieldUrl, text: $form.url, prompt: Text(L10n.createFieldUrlPrompt))
                    .submits(.url, focus: $focus, order: fieldOrder, onLast: generate)
                    .keyboardType(.URL)
                    .textContentType(.URL)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
            }
        case .wifi:
            LabeledField(L10n.createFieldSsid) {
                TextField(L10n.createFieldSsid, text: $form.wifi.ssid, prompt: Text(L10n.createFieldSsidPrompt))
                    .submits(.ssid, focus: $focus, order: fieldOrder, onLast: generate)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
            }
            Picker(L10n.createFieldSecurity, selection: $form.wifi.security) {
                Text(L10n.resultWifiSecurityWpa).tag(WiFiNetwork.Security.wpa)
                Text(L10n.resultWifiSecurityWep).tag(WiFiNetwork.Security.wep)
                Text(L10n.resultWifiSecurityOpen).tag(WiFiNetwork.Security.open)
            }
            if form.wifi.security != .open {
                LabeledField(L10n.createFieldPassword) {
                    SecureField(L10n.createFieldPassword, text: $form.wifi.password)
                        .submits(.password, focus: $focus, order: fieldOrder, onLast: generate)
                        .textContentType(.password)
                }
            }
            Toggle(L10n.createFieldHidden, isOn: $form.wifi.isHidden)
                .tint(AppColor.accentFill)
        case .contact:
            LabeledField(L10n.createFieldFamilyName) {
                TextField(L10n.createFieldFamilyName, text: $form.contact.familyName).textContentType(.familyName)
                    .submits(.familyName, focus: $focus, order: fieldOrder, onLast: generate)
            }
            LabeledField(L10n.createFieldGivenName) {
                TextField(L10n.createFieldGivenName, text: $form.contact.givenName).textContentType(.givenName)
                    .submits(.givenName, focus: $focus, order: fieldOrder, onLast: generate)
            }
            LabeledField(L10n.createFieldOrganization) {
                TextField(L10n.createFieldOrganization, text: $form.contact.organization).textContentType(.organizationName)
                    .submits(.organization, focus: $focus, order: fieldOrder, onLast: generate)
            }
            LabeledField(L10n.createFieldJobTitle) {
                TextField(L10n.createFieldJobTitle, text: $form.contact.jobTitle).textContentType(.jobTitle)
                    .submits(.jobTitle, focus: $focus, order: fieldOrder, onLast: generate)
            }
            LabeledField(L10n.createFieldPhone) {
                TextField(L10n.createFieldPhone, text: $form.contact.phone).keyboardType(.phonePad).textContentType(.telephoneNumber)
                    .focused($focus, equals: .phone)
            }
            LabeledField(L10n.createFieldEmail) {
                TextField(L10n.createFieldEmail, text: $form.contact.email)
                    .submits(.email, focus: $focus, order: fieldOrder, onLast: generate)
                    .keyboardType(.emailAddress)
                    .textContentType(.emailAddress)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
            }
            LabeledField(L10n.createFieldUrlContact) {
                TextField(L10n.createFieldUrlContact, text: $form.contact.url)
                    .submits(.contactURL, focus: $focus, order: fieldOrder, onLast: generate)
                    .keyboardType(.URL)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
            }
            LabeledField(L10n.createFieldAddress) {
                TextField(L10n.createFieldAddress, text: $form.contact.address, axis: .vertical).textContentType(.fullStreetAddress)
                    .focused($focus, equals: .address)
            }
            LabeledField(L10n.createFieldNote) {
                TextField(L10n.createFieldNote, text: $form.contact.note, axis: .vertical)
                    .focused($focus, equals: .note)
            }
        case .event:
            LabeledField(L10n.createFieldEventTitle) {
                TextField(L10n.createFieldEventTitle, text: $form.event.title)
                    .submits(.eventTitle, focus: $focus, order: fieldOrder, onLast: generate)
            }
            LabeledField(L10n.createFieldLocation) {
                TextField(L10n.createFieldLocation, text: $form.event.location)
                    .submits(.location, focus: $focus, order: fieldOrder, onLast: generate)
            }
            Toggle(L10n.createFieldAllDay, isOn: $form.event.isAllDay)
                .tint(AppColor.accentFill)
            DatePicker(L10n.createFieldStart, selection: $form.event.start, displayedComponents: form.event.isAllDay ? [.date] : [.date, .hourAndMinute])
            DatePicker(L10n.createFieldEnd, selection: $form.event.end, in: form.event.start..., displayedComponents: form.event.isAllDay ? [.date] : [.date, .hourAndMinute])
            LabeledField(L10n.createFieldNotes) {
                TextField(L10n.createFieldNotes, text: $form.event.notes, axis: .vertical)
                    .focused($focus, equals: .notes)
            }
        case .email:
            LabeledField(L10n.createFieldMailTo) {
                TextField(L10n.createFieldMailTo, text: $form.email.address, prompt: Text(L10n.createFieldMailToPrompt))
                    .submits(.mailTo, focus: $focus, order: fieldOrder, onLast: generate)
                    .keyboardType(.emailAddress)
                    .textContentType(.emailAddress)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
            }
            LabeledField(L10n.createFieldSubject) {
                TextField(L10n.createFieldSubject, text: $form.email.subject)
                    .submits(.subject, focus: $focus, order: fieldOrder, onLast: generate)
            }
            LabeledField(L10n.createFieldBody) {
                TextField(L10n.createFieldBody, text: $form.email.body, axis: .vertical)
                    .lineLimit(3...10)
                    .focused($focus, equals: .body)
            }
        case .phone:
            LabeledField(L10n.createFieldPhoneNumber) {
                TextField(L10n.createFieldPhoneNumber, text: $form.phone, prompt: Text(L10n.createFieldPhoneNumberPrompt))
                    .keyboardType(.phonePad)
                    .textContentType(.telephoneNumber)
                    .focused($focus, equals: .phoneNumber)
            }
        case .sms:
            LabeledField(L10n.createFieldSmsTo) {
                TextField(L10n.createFieldSmsTo, text: $form.sms.number, prompt: Text(L10n.createFieldPhoneNumberPrompt))
                    .keyboardType(.phonePad)
                    .textContentType(.telephoneNumber)
                    .focused($focus, equals: .smsTo)
            }
            LabeledField(L10n.createFieldSmsBody) {
                TextField(L10n.createFieldSmsBody, text: $form.sms.body, axis: .vertical)
                    .lineLimit(2...6)
                    .focused($focus, equals: .smsBody)
            }
        case .geo:
            LabeledField(L10n.createFieldLatitude) {
                TextField(L10n.createFieldLatitude, text: $form.geo.latitude, prompt: Text(verbatim: "35.68124"))
                    .keyboardType(.numbersAndPunctuation)
                    .monospacedDigit()
                    .submits(.latitude, focus: $focus, order: fieldOrder, onLast: generate)
            }
            LabeledField(L10n.createFieldLongitude) {
                TextField(L10n.createFieldLongitude, text: $form.geo.longitude, prompt: Text(verbatim: "139.76712"))
                    .keyboardType(.numbersAndPunctuation)
                    .monospacedDigit()
                    .submits(.longitude, focus: $focus, order: fieldOrder, onLast: generate)
            }
            LabeledField(L10n.createFieldPlaceName) {
                TextField(L10n.createFieldPlaceName, text: $form.geo.name)
                    .submits(.placeName, focus: $focus, order: fieldOrder, onLast: generate)
            }
            Button(action: fillCurrentLocation) {
                if isLocating {
                    Label {
                        Text(L10n.createGeoLocating)
                    } icon: {
                        ProgressView()
                    }
                } else {
                    Label(L10n.createGeoUseCurrent, systemImage: "location")
                }
            }
            .disabled(isLocating)
            Label(L10n.createGeoNote, systemImage: "checkmark.shield")
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
    }

    // MARK: Preview

    @ViewBuilder
    private var preview: some View {
        if let generated {
            // Colors apply to the saved, shared and printed image only; the history keeps the content.
            let image = QRColorPalette.colored(generated.image, foreground: foreground, background: background) ?? generated.image
            VStack(spacing: 14) {
                Image(uiImage: image)
                    .resizable()
                    .interpolation(.none)
                    .scaledToFit()
                    .frame(maxWidth: 280)
                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                    .accessibilityLabel(L10n.createImageA11y)
                    .accessibilityValue(generated.content)
                Text(generated.content)
                    .font(.footnote.monospaced())
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                    .textSelection(.enabled)
                    .lineLimit(6)
                if generated.isSaved {
                    Label(L10n.resultSaved, systemImage: "checkmark.circle.fill")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
                QRColorPicker(foreground: $foreground, background: $background, isPro: isPro) {
                    requestPro(.allCodeTypes)
                }
                .onChange(of: [foreground, background]) { savedToPhotos = false }
                Button {
                    saveToPhotos(image)
                } label: {
                    Label(savedToPhotos ? L10n.createSavedToPhotos : L10n.createSaveToPhotos, systemImage: savedToPhotos ? "checkmark" : "square.and.arrow.down")
                }
                .buttonStyle(PrimaryButtonStyle())
                .disabled(isSavingPhoto || savedToPhotos)
                ShareLink(item: Image(uiImage: image), preview: SharePreview(kind.title, image: Image(uiImage: image))) {
                    Label(L10n.commonShare, systemImage: "square.and.arrow.up")
                        .font(.headline)
                        .frame(maxWidth: .infinity, minHeight: 52)
                        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                }
                .foregroundStyle(Color.accentColor)
            }
            .frame(maxWidth: .infinity)
        } else {
            ContentUnavailableView(L10n.createSectionPreview, systemImage: "qrcode", description: Text(L10n.createPreviewEmpty))
        }
    }

    // MARK: Actions

    /// Fields of the current kind in return-key order (only those currently shown).
    private var fieldOrder: [Field] {
        switch kind {
        case .text: [.text]
        case .url: [.url]
        case .wifi: form.wifi.security == .open ? [.ssid] : [.ssid, .password]
        case .contact: [.familyName, .givenName, .organization, .jobTitle, .phone, .email, .contactURL, .address, .note]
        case .event: [.eventTitle, .location, .notes]
        case .email: [.mailTo, .subject, .body]
        case .phone: [.phoneNumber]
        case .sms: [.smsTo, .smsBody]
        case .geo: [.latitude, .longitude, .placeName]
        }
    }

    private func generate() {
        focus = nil
        guard let content = encodedContent() else {
            errorMessage = invalidMessage
            return
        }
        guard let image = QRCodeRenderer.image(for: content) else {
            errorMessage = L10n.createTooLong
            return
        }
        var isSaved = false
        if settings.isAutosaveEnabled {
            let draft = RecordDraft(content: content, kind: kind.payloadKind, symbology: .qr, source: .created)
            isSaved = (try? HistoryRecorder(context: modelContext).record(draft, isPro: isPro)) != nil
        }
        errorMessage = nil
        savedToPhotos = false
        generated = GeneratedCode(content: content, image: image, isSaved: isSaved)
    }

    private func encodedContent() -> String? {
        switch kind {
        case .text: PayloadEncoder.text(form.text)
        case .url: PayloadEncoder.url(form.url)
        case .wifi: PayloadEncoder.wifi(form.wifi)
        case .contact: PayloadEncoder.contact(form.contact)
        case .event: PayloadEncoder.event(form.event)
        case .email: PayloadEncoder.email(form.email)
        case .phone: PayloadEncoder.phone(form.phone)
        case .sms: PayloadEncoder.sms(form.sms)
        case .geo: PayloadEncoder.geo(form.geo)
        }
    }

    private var invalidMessage: String {
        switch kind {
        case .text: L10n.createInvalidText
        case .url: L10n.createInvalidUrl
        case .wifi: L10n.createInvalidWifi
        case .contact: L10n.createInvalidContact
        case .event: L10n.createInvalidEvent
        case .email: L10n.createInvalidEmail
        case .phone: L10n.createInvalidPhone
        case .sms: L10n.createInvalidSms
        case .geo: L10n.createInvalidGeo
        }
    }

    /// Fills latitude and longitude from a one-shot location fix (only after the user tapped the button).
    private func fillCurrentLocation() {
        focus = nil
        let provider = location ?? CurrentLocation()
        location = provider
        isLocating = true
        Task {
            defer { isLocating = false }
            do {
                let coordinate = try await provider.request()
                form.geo.latitude = PayloadEncoder.format(coordinate.latitude)
                form.geo.longitude = PayloadEncoder.format(coordinate.longitude)
            } catch CurrentLocation.Failure.denied {
                isLocationDeniedAlertPresented = true
            } catch {
                errorMessage = L10n.createGeoFailed
            }
        }
    }

    private func saveToPhotos(_ image: UIImage) {
        isSavingPhoto = true
        Task {
            let outcome = await PhotoLibrarySaver.save(image)
            isSavingPhoto = false
            switch outcome {
            case .saved:
                savedToPhotos = true
                AccessibilityNotification.Announcement(L10n.createSavedToPhotos).post()
            case .denied:
                photoAlert = .denied
            case .failed:
                photoAlert = .failed
            }
        }
    }

    private var isPhotoAlertPresented: Binding<Bool> {
        Binding(get: { photoAlert != nil }, set: { if !$0 { photoAlert = nil } })
    }
}

private struct FormState: Equatable {
    var text = ""
    var url = ""
    var wifi = WiFiDraft()
    var contact = ContactDraft()
    var email = EmailDraft()
    var phone = ""
    var sms = SMSDraft()
    var geo = GeoDraft()
    var event: EventDraft = {
        let calendar = Calendar.current
        let nextHour = calendar.nextDate(after: .now, matching: DateComponents(minute: 0), matchingPolicy: .nextTime) ?? .now
        return EventDraft(start: nextHour, end: nextHour.addingTimeInterval(3600))
    }()
}

private struct GeneratedCode: Equatable {
    let content: String
    let image: UIImage
    let isSaved: Bool
}

private enum PhotoAlert: Equatable {
    case denied
    case failed

    var title: String {
        switch self {
        case .denied: L10n.createPhotoDeniedTitle
        case .failed: L10n.createPhotoFailedTitle
        }
    }

    var message: String {
        switch self {
        case .denied: L10n.createPhotoDeniedMessage
        case .failed: L10n.createPhotoFailedMessage
        }
    }
}

/// A visible label above its field (HIG: every field has a label, not just a placeholder).
/// With `onPaste`, a paste button sits at the trailing end of the label and replaces the field's text with what
/// was copied (read only when tapped).
private struct LabeledField<Content: View>: View {
    let title: String
    var onPaste: (@MainActor @Sendable (String) -> Void)?
    @ViewBuilder let content: Content

    init(_ title: String, onPaste: (@MainActor @Sendable (String) -> Void)? = nil, @ViewBuilder content: () -> Content) {
        self.title = title
        self.onPaste = onPaste
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(title)
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(.secondary)
                    .accessibilityHidden(true)
                if let onPaste {
                    Spacer()
                    PasteButton(payloadType: String.self) { strings in
                        guard let text = strings.first else { return }
                        Task { @MainActor in onPaste(text) }
                    }
                    .labelStyle(.titleAndIcon)
                    .buttonBorderShape(.capsule)
                    .controlSize(.small)
                    .accessibilityLabel(L10n.createPasteA11y)
                }
            }
            content
        }
    }
}

private extension View {
    /// Return key moves to the next field ("次へ"), or runs `onLast` from the last one ("完了").
    func submits<Field: Hashable>(_ field: Field, focus: FocusState<Field?>.Binding, order: [Field], onLast: @escaping () -> Void) -> some View {
        let next = order.firstIndex(of: field).flatMap { order.indices.contains($0 + 1) ? order[$0 + 1] : nil }
        return self
            .focused(focus, equals: field)
            .submitLabel(next == nil ? .done : .next)
            .onSubmit {
                if let next {
                    focus.wrappedValue = next
                } else {
                    onLast()
                }
            }
    }
}
