import UIKit
import WebKit
import MetricKit

// Info.plist declares only the application scene. Let UIKit mirror the same
// window over AirPlay or a cable instead of starting a second game on the TV.
@main
final class LacesApp: UIResponder, UIApplicationDelegate {}

final class GameScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func sceneDidEnterBackground(_ scene: UIScene) {
        if window != nil { GameDiagnostics.shared.locations.setBackground(true) }
    }

    func sceneWillEnterForeground(_ scene: UIScene) {
        if window != nil { GameDiagnostics.shared.locations.setBackground(false) }
    }

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        // Also reject any external session restored from an older build.
        guard session.role == .windowApplication, let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameController()
        self.window = window
        window.makeKeyAndVisible()
    }
}

// Survives a dead web process even if its pending localStorage writes were lost.
// The only positions here are game labels. Never record device coordinates.
private final class PlaytestLocations {
    private struct Place: Codable {
        let at: Int64
        let from, to, phase, version: String
    }
    private struct Incident: Codable {
        let at: Int64
        let event: String
        let background: Bool
        let location: Place?
    }
    private struct State: Codable {
        var current: Place?
        var background = false
        var history: [Incident] = []
    }
    private let file: URL
    private var state: State
    private var now: Int64 { Int64(Date().timeIntervalSince1970 * 1000) }

    init(file: URL = URL.applicationSupportDirectory.appendingPathComponent("laces-locations-v1.json")) {
        self.file = file
        let data = try? Data(contentsOf: file)
        state = data.flatMap { try? JSONDecoder().decode(State.self, from: $0) } ?? State()
        // A previous foreground checkpoint alone cannot prove a crash.
        if state.current != nil && !state.background {
            record("interruptedForeground")
        } else if state.background {
            state.current = nil
            state.background = false
            save()
        }
    }

    func update(_ fields: [String: String]) {
        guard let phase = fields["phase"] else { return }
        if phase == "menu" { clearCurrent(); return }
        guard ["entering", "transfer", "leaving", "playing"].contains(phase),
              let from = fields["from"], let to = fields["to"], !to.isEmpty,
              from.utf8.count <= 320, to.utf8.count <= 320, from.count <= 80, to.count <= 80,
              let version = fields["version"], version.utf8.count <= 32, !version.isEmpty else { return }
        if let old = state.current, old.phase == phase, old.from == from,
           old.to == to, old.version == version { return }
        state.current = Place(at: now, from: from, to: to, phase: phase, version: version)
        save()
    }

    func setBackground(_ value: Bool) {
        guard state.background != value else { return }
        state.background = value
        save()
    }

    func record(_ event: String) {
        let incident = Incident(at: now, event: event, background: state.background, location: state.current)
        state.history = Array(state.history.suffix(23)) + [incident]
        if event != "memoryWarning" { state.current = nil }
        save()
    }

    func clearCurrent() {
        guard state.current != nil else { return }
        state.current = nil
        save()
    }

    func clearHistory() {
        state.history.removeAll()
        save()
    }

    private func save() {
        do {
            try FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
            try JSONEncoder().encode(state).write(to: file, options: .atomic)
            var local = file
            var flags = URLResourceValues()
            flags.isExcludedFromBackup = true
            try local.setResourceValues(flags)
        } catch {
            NSLog("Laces could not save the playtest location history.")
        }
    }
}

// MetricKit can process subscriber removal asynchronously, after a controller
// has gone away. Keep one subscriber and its pending counts for the app lifetime.
@MainActor
private final class GameDiagnostics: NSObject, MXMetricManagerSubscriber, WKScriptMessageHandler {
    static let shared = GameDiagnostics()
    weak var controller: GameController?
    let locations = PlaytestLocations()

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.webView === controller?.viewIfLoaded,
              let url = message.frameInfo.request.url, url.isFileURL,
              ["Park.html", "Menu.html"].contains(url.lastPathComponent) else { return }
        if message.body as? String == "clear" { locations.clearHistory() }
        else if let fields = message.body as? [String: String] { locations.update(fields) }
    }

    private override init() {
        super.init()
        MXMetricManager.shared.add(self)
    }

    // Only counts cross into the page. A delayed MetricKit report cannot
    // identify which room was active when the crash happened.
    enum Diagnostic: String { case memoryWarning, webTermination, crash }
    private var pending: [Diagnostic: Int] = [:]
    private var delivering = false

    // Subscribe to new deliveries only. Never replay pastDiagnosticPayloads
    // on launch or treat a backgrounded session as a crash.
    nonisolated func didReceive(_ payloads: [MXDiagnosticPayload]) {
        let count = payloads.reduce(0) { $0 + ($1.crashDiagnostics?.count ?? 0) }
        guard count > 0 else { return }
        DispatchQueue.main.async { [weak self] in self?.record(.crash, count: count) }
    }

    func record(_ kind: Diagnostic, count: Int = 1) {
        if kind != .crash { locations.record(kind.rawValue) }
        pending[kind, default: 0] += count
        deliverPending()
    }

    // Script listeners are installed before didFinish. Keep only undelivered
    // counts while WebKit reloads, including signals arriving during a send.
    func deliverPending() {
        guard controller?.pageReady == true, !delivering, let (kind, count) = pending.first,
              let game = controller?.viewIfLoaded as? WKWebView else { return }
        delivering = true
        let script = """
        !!window.playtestDashboard && window.dispatchEvent(new CustomEvent('laces-diagnostic',
            {detail:{type:'\(kind.rawValue)',count:\(count)}}))
        """
        game.evaluateJavaScript(script) { [weak self, weak game] result, _ in
            guard let self else { return }
            self.delivering = false
            guard result as? Bool == true else {
                if self.controller?.viewIfLoaded !== game { self.deliverPending() }
                return
            }
            let remaining = (self.pending[kind] ?? 0) - count
            self.pending[kind] = remaining > 0 ? remaining : nil
            self.deliverPending()
        }
    }
}

final class GameController: UIViewController, WKNavigationDelegate,
                            UIGestureRecognizerDelegate {
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    fileprivate var pageReady = false
    private let diagnostics = GameDiagnostics.shared

    override func loadView() {
        let config = WKWebViewConfiguration()
        // Holds belong to the game. CSS alone doesn't disable WebKit's selection loupe.
        config.preferences.isTextInteractionEnabled = false
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        var family = UIDevice.current.userInterfaceIdiom == .pad ? "iPad" : "iPhone"
        #if targetEnvironment(simulator)
        family += " simulator"
        #endif
        config.userContentController.add(diagnostics, name: "lacesLocation")
        config.userContentController.addUserScript(WKUserScript(
            source: """
            window.lacesDeviceFamily = '\(family)';
            window.addEventListener('laces-clear-playtest', () => window.webkit.messageHandlers.lacesLocation.postMessage('clear'));
            """,
            injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let game = WKWebView(frame: .zero, configuration: config)
        game.navigationDelegate = self
        game.isOpaque = false
        game.backgroundColor = .black
        game.scrollView.contentInsetAdjustmentBehavior = .never
        game.scrollView.isScrollEnabled = false
        game.scrollView.bounces = false
        game.scrollView.pinchGestureRecognizer?.isEnabled = false
        #if DEBUG
        if #available(iOS 16.4, *) { game.isInspectable = true }
        #endif
        let hold = UILongPressGestureRecognizer(target: self, action: #selector(showDashboard(_:)))
        hold.minimumPressDuration = 0.8
        hold.numberOfTouchesRequired = 2
        hold.delaysTouchesBegan = false
        hold.delaysTouchesEnded = false
        hold.cancelsTouchesInView = false
        hold.delegate = self
        game.addGestureRecognizer(hold)
        view = game
        start(game, coldLaunch: true)
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        diagnostics.controller = self
    }

    // A held joystick and Jump are a normal two-finger gesture in the lower HUD.
    func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
        guard let surface = gestureRecognizer.view else { return false }
        return gestureRecognizer.location(in: surface).y < surface.bounds.midY
    }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer) -> Bool {
        true
    }

    @objc private func showDashboard(_ sender: UILongPressGestureRecognizer) {
        guard sender.state == .began, let game = sender.view as? WKWebView else { return }
        guard let url = game.url, url.lastPathComponent == "Park.html", presentedViewController == nil else { return }
        game.evaluateJavaScript("window.canRestartTutorial?.() ?? false") { [weak self] result, _ in
            guard let self = self, game.url == url, self.presentedViewController == nil else { return }
            self.presentTools(for: game, tutorial: result as? Bool == true)
        }
    }

    private func presentTools(for game: WKWebView, tutorial: Bool) {
        let options = UIAlertController(title: tutorial ? "Tutorial" : "Playtest", message: nil, preferredStyle: .alert)
        options.addAction(UIAlertAction(title: "Resume", style: .cancel))
        options.addAction(UIAlertAction(title: "Debug", style: .default) { _ in
            // Open the existing panel once without pinning its shortcut to the HUD.
            game.evaluateJavaScript("document.getElementById('debugToggle')?.click()")
        })
        options.addAction(UIAlertAction(title: "Mark bug", style: .default) { _ in
            game.evaluateJavaScript("window.markLacesBug?.()") { [weak self] result, _ in
                let title = result as? Bool == true ? "Bug marked on this device" : "Could not save bug mark"
                let notice = UIAlertController(title: title, message: nil, preferredStyle: .alert)
                notice.addAction(UIAlertAction(title: "Resume", style: .default))
                self?.present(notice, animated: true)
            }
        })
        options.addAction(UIAlertAction(title: "Dashboard", style: .default) { _ in
            game.evaluateJavaScript("window.openPlaytestDashboard?.()")
        })
        if tutorial {
            options.addAction(UIAlertAction(title: "Restart tutorial", style: .default) { _ in
                // The game may have finished the tutorial while the menu was open.
                game.evaluateJavaScript("if (window.canRestartTutorial?.()) location.reload()")
            })
        }
        options.addAction(UIAlertAction(title: "End run and return to menu", style: .destructive) { [weak self] _ in
            game.evaluateJavaScript("window.lacesPlaytest?.end()") { _, _ in
                self?.start(game)
            }
        })
        present(options, animated: true)
    }

    override func didReceiveMemoryWarning() {
        super.didReceiveMemoryWarning()
        diagnostics.record(.memoryWarning)
    }

    private func start(_ game: WKWebView, coldLaunch: Bool = false) {
        diagnostics.locations.clearCurrent()
        pageReady = false
        guard let entry = Bundle.main.url(forResource: "Menu", withExtension: "html", subdirectory: "Game") else {
            preconditionFailure("Run iOS/prepare.py before building Laces")
        }
        var menu = URLComponents(url: entry, resolvingAgainstBaseURL: false)
        if !coldLaunch { menu?.fragment = "return" }
        game.loadFileURL(menu?.url ?? entry, allowingReadAccessTo: entry.deletingLastPathComponent())
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        pageReady = false
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if webView.url?.lastPathComponent == "Menu.html" { diagnostics.locations.clearCurrent() }
        pageReady = true
        diagnostics.deliverPending()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        pageReady = false
        diagnostics.record(.webTermination)
        start(webView)
    }
}
