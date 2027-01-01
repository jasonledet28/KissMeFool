import UIKit
import WebKit
import MetricKit

// Info.plist declares only the application scene. Let UIKit mirror the same
// window over AirPlay or a cable instead of starting a second game on the TV.
@main
final class LacesApp: UIResponder, UIApplicationDelegate {}

final class GameScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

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

// MetricKit can process subscriber removal asynchronously, after a controller
// has gone away. Keep one subscriber and its pending counts for the app lifetime.
@MainActor
private final class GameDiagnostics: NSObject, MXMetricManagerSubscriber {
    static let shared = GameDiagnostics()
    weak var controller: GameController?

    private override init() {
        super.init()
        MXMetricManager.shared.add(self)
    }

    // Only counts cross into the page. No diagnostic payloads, device IDs or
    // individual crash records are stored. The dashboard owns local persistence.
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
        config.userContentController.addUserScript(WKUserScript(
            source: "window.lacesDeviceFamily = '\(family)'",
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
        guard game.url?.lastPathComponent == "Park.html", presentedViewController == nil else { return }
        let options = UIAlertController(title: "Playtest", message: nil, preferredStyle: .alert)
        options.addAction(UIAlertAction(title: "Resume", style: .cancel))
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
        pageReady = true
        diagnostics.deliverPending()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        pageReady = false
        diagnostics.record(.webTermination)
        start(webView)
    }
}
